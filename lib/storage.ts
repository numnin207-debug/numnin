import { supabase } from './supabase';
import { Book, User, UserRole, ChatConversation, SwapInProcess, ListingType, BookStatus } from './types';
import { generateCoverSvgUri } from './textbookCovers';
import { INITIAL_BOOKS, INITIAL_USERS, INITIAL_CHATS, INITIAL_SWAP_PROCESS } from './mockData';

const BOOKS_STORAGE_KEY = 'bookloop_books_v1';
const BOOKS_SYNC_KEY = 'bookloop_books_sync';
const BANNED_USERS_KEY = 'bookloop_banned_users';

export function getBannedUserIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(BANNED_USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function isUserBanned(userIdOrEmail?: string | null): boolean {
  if (!userIdOrEmail) return false;
  const list = getBannedUserIds();
  const lower = userIdOrEmail.toLowerCase().trim();
  return list.some((item) => item.toLowerCase() === lower);
}

export function toggleBanUser(userIdOrEmail: string): boolean {
  if (typeof window === 'undefined') return false;
  const list = getBannedUserIds();
  const lower = userIdOrEmail.toLowerCase().trim();
  const exists = list.some((item) => item.toLowerCase() === lower);
  let next: string[];
  if (exists) {
    next = list.filter((item) => item.toLowerCase() !== lower);
  } else {
    next = [...list, lower];
  }
  try {
    window.localStorage.setItem(BANNED_USERS_KEY, JSON.stringify(next));
  } catch {}
  return !exists;
}

// Server/fallback in-memory store initialized from INITIAL_BOOKS
let memoryBooks: Book[] = [...INITIAL_BOOKS];

// ─── LocalStorage Book Helpers ───────────────────────────────────────────────

function readLocalBooks(): Book[] {
  if (typeof window === 'undefined') {
    return [...memoryBooks];
  }
  try {
    const raw = window.localStorage.getItem(BOOKS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        memoryBooks = parsed;
        return parsed;
      }
    }
    window.localStorage.setItem(BOOKS_STORAGE_KEY, JSON.stringify(INITIAL_BOOKS));
    memoryBooks = [...INITIAL_BOOKS];
    return [...INITIAL_BOOKS];
  } catch {
    return [...INITIAL_BOOKS];
  }
}

function writeLocalBooks(books: Book[]) {
  memoryBooks = [...books];
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(BOOKS_STORAGE_KEY, JSON.stringify(books));
      window.localStorage.setItem(BOOKS_SYNC_KEY, String(Date.now()));
      // Broadcast update event so all open tabs and components sync instantly
      window.dispatchEvent(new CustomEvent('bookloop-books-updated', { detail: books }));
    } catch {
      // Ignore quota errors on very large base64 images
    }
  }
}

// ─── Cover Image Helpers ─────────────────────────────────────────────────────

export function resolveCoverUrl(rawUrl?: string | null, courseCode?: string): string {
  const url = (rawUrl || '').trim();
  if (!url) return generateCoverSvgUri(courseCode || 'DIT205');
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:') || url.startsWith('/')) {
    return url;
  }
  if (url.startsWith('books/')) return `/${url}`;
  return `/books/${url}`;
}

export const MAX_COVER_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * Validate cover image file before preview/upload (type & <= 5 MB).
 * Returns Thai error message if invalid, or null if valid.
 */
export function validateCoverFile(file: File): string | null {
  if (!file.type.startsWith('image/')) {
    return 'กรุณาเลือกไฟล์รูปภาพเท่านั้น (เช่น .jpg, .png, .webp)';
  }
  if (file.size > MAX_COVER_FILE_SIZE_BYTES) {
    const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
    return `ไฟล์รูปภาพมีขนาดใหญ่เกิน 5 MB (ขนาดไฟล์ของคุณคือ ${sizeMB} MB) กรุณาเลือกรูปที่มีขนาดไม่เกิน 5 MB`;
  }
  return null;
}

/**
 * Resize and compress image on the client via HTMLCanvasElement
 * to support high-resolution mobile camera photos smoothly on Vercel/Supabase.
 */
async function compressImageOnClient(
  file: File,
  maxDimension = 1200,
  quality = 0.82
): Promise<Blob> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return file;
  }

  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      try {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          resolve(file);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(objectUrl);
            resolve(blob || file);
          },
          'image/jpeg',
          quality
        );
      } catch {
        URL.revokeObjectURL(objectUrl);
        resolve(file);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        resolve(generateCoverSvgUri('DIT205'));
      }
    };
    reader.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์รูปภาพได้'));
    reader.readAsDataURL(blob);
  });
}

/**
 * Validate, compress on client, and upload cover image directly to
 * Supabase Storage bucket `book-covers`, returning the Public URL.
 * Works on Vercel serverless deployments (no local filesystem writes).
 */
export async function uploadBookCover(file: File, userId?: string): Promise<string> {
  const validationErr = validateCoverFile(file);
  if (validationErr) {
    throw new Error(validationErr);
  }

  // 1. Compress high-res mobile photo on client before upload
  const compressedBlob = await compressImageOnClient(file, 1200, 0.82);

  // 2. Upload to Supabase Storage (`book-covers`) and get Public URL
  try {
    const safeFolder = (userId || 'guest').replace(/[^a-zA-Z0-9_-]/g, '');
    const filePath = `${safeFolder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('book-covers')
      .upload(filePath, compressedBlob, {
        contentType: 'image/jpeg',
        cacheControl: '3600',
        upsert: false,
      });

    if (!uploadError && uploadData?.path) {
      const { data: publicUrlData } = supabase.storage
        .from('book-covers')
        .getPublicUrl(uploadData.path);

      if (publicUrlData?.publicUrl) {
        return publicUrlData.publicUrl;
      }
    } else if (uploadError) {
      console.warn('[BookLoop] Supabase Storage book-covers upload warning:', uploadError.message);
    }
  } catch (err) {
    console.warn('[BookLoop] Supabase Storage upload exception:', err);
  }

  // 3. Safe fallback to compressed Data URL if Storage policy is not yet enabled
  return blobToDataUrl(compressedBlob);
}

// ─── Supabase Row Mapper ─────────────────────────────────────────────────────

export function mapSupabaseRowToBook(r: any): Book {
  const type: ListingType =
    r.type ||
    r.listing_type ||
    (r.category && r.category.includes('แจกฟรี')
      ? 'free'
      : r.category && r.category.includes('แลกเปลี่ยน')
      ? 'swap'
      : 'sale');

  const price = Number(
    r.price || (r.category && r.category.match(/฿(\d+)/) ? r.category.match(/฿(\d+)/)[1] : 0)
  );

  const condPercent = Number(r.condition_percent || r.conditionPercent || 95);

  return {
    id: String(r.id),
    title: r.title || 'หนังสือเรียน ม.รังสิต',
    author: r.author || 'ไม่ระบุผู้แต่ง',
    courseCode: (r.course_code || r.courseCode || 'DIT205').toUpperCase(),
    courseName: r.course_name || r.courseName,
    faculty: r.faculty || 'มหาวิทยาลัยรังสิต',
    category: r.category || 'หนังสือเรียน ม.รังสิต',
    type,
    price: type === 'sale' ? price : 0,
    originalPrice: Number(r.original_price || (price > 0 ? price * 2 : 0)),
    condition:
      r.condition || (condPercent >= 95 ? 'like_new' : condPercent >= 85 ? 'good' : 'fair'),
    conditionPercent: condPercent,
    description: r.description || 'หนังสือเรียน ม.รังสิต สภาพดี พร้อมส่งต่อ',
    imageUrl: resolveCoverUrl(r.cover_url || r.imageUrl || r.image_url, r.course_code || r.courseCode),
    exchangeFor: r.exchange_for || r.exchangeFor,
    campus: r.campus || 'มหาวิทยาลัยรังสิต',
    meetingPoints:
      Array.isArray(r.meeting_points) && r.meeting_points.length > 0
        ? r.meeting_points
        : ['ตึก 1 (อาคารอาทิตย์ อุไรรัตน์)', 'หอสมุด ม.รังสิต'],
    sellerId: r.user_id || r.seller_id || r.sellerId || 'user-me',
    user_id: r.user_id || r.seller_id || r.sellerId || '',
    status: (r.status as BookStatus) || 'available',
    views: Number(r.views || 0),
    likes: Number(r.likes || 0),
    createdAt: r.created_at || new Date().toISOString(),
  };
}

// ─── Books CRUD (Direct from Supabase without limit, ordered by id DESC) ─────

export async function getBooks(query?: {
  q?: string;
  category?: string;
  faculty?: string;
  type?: string;
  courseCode?: string;
  condition?: string;
  minPrice?: number;
  maxPrice?: number;
  status?: string;
}): Promise<Book[]> {
  try {
    // ดึงหนังสือทั้งหมดจาก Supabase โดยไม่มี limit และเรียงตาม id ล่าสุด
    let req = supabase.from('books').select('*');
    if (query?.status) {
      req = req.eq('status', query.status);
    }
    req = req.order('id', { ascending: false });

    const [booksRes, users] = await Promise.all([req, getUsers()]);
    const userMap = new Map<string, User>(users.map((u) => [u.id, u]));

    if (booksRes.data && booksRes.data.length > 0) {
      let list = booksRes.data.map((r) => {
        const b = mapSupabaseRowToBook(r);
        const owner = r.user_id ? userMap.get(r.user_id) : undefined;
        if (owner) {
          b.seller = owner;
          b.sellerId = owner.id;
          b.user_id = owner.id;
        } else if (r.user_id) {
          b.seller = {
            id: r.user_id,
            name: 'นักศึกษา ม.รังสิต',
            email: 'student@rsu.ac.th',
            studentId: 'RSU-68',
            faculty: b.faculty || 'มหาวิทยาลัยรังสิต',
            campus: 'มหาวิทยาลัยรังสิต',
            role: 'user',
            roleTitle: 'นักศึกษา ม.รังสิต',
            isVerified: true,
            isActive: true,
            rating: 5.0,
            reviewsCount: 5,
            joinedDate: 'สมาชิก ม.รังสิต',
            avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(r.user_id)}`,
          };
          b.sellerId = r.user_id;
          b.user_id = r.user_id;
        }
        return b;
      });

      if (!query) return list;

      if (query.q) {
        const search = query.q.toLowerCase().trim();
        list = list.filter(
          (b) =>
            b.title.toLowerCase().includes(search) ||
            b.author.toLowerCase().includes(search) ||
            b.courseCode.toLowerCase().includes(search) ||
            (b.faculty && b.faculty.toLowerCase().includes(search)) ||
            (b.category && b.category.toLowerCase().includes(search))
        );
      }

      if (query.category && query.category !== 'ทั้งหมด') {
        list = list.filter((b) => b.category.includes(query.category!));
      }

      if (query.faculty && query.faculty !== 'ทั้งหมด') {
        list = list.filter((b) => b.faculty === query.faculty);
      }

      if (query.type && query.type !== 'all') {
        list = list.filter((b) => b.type === query.type);
      }

      if (query.courseCode) {
        list = list.filter((b) => b.courseCode.toUpperCase() === query.courseCode!.toUpperCase());
      }

      if (query.condition) {
        list = list.filter((b) => b.condition === query.condition);
      }

      if (query.minPrice !== undefined) {
        list = list.filter((b) => b.price >= query.minPrice!);
      }

      if (query.maxPrice !== undefined) {
        list = list.filter((b) => b.price <= query.maxPrice!);
      }

      return list;
    }
  } catch (err) {
    console.error('Supabase getBooks error:', err);
  }

  // Fallback to local memory only if Supabase is offline or permission is pending
  let list = readLocalBooks().map((b) => ({
    ...b,
    imageUrl: resolveCoverUrl(b.imageUrl, b.courseCode),
  }));

  if (!query) return list;

  if (query.q) {
    const search = query.q.toLowerCase().trim();
    list = list.filter(
      (b) =>
        b.title.toLowerCase().includes(search) ||
        b.author.toLowerCase().includes(search) ||
        b.courseCode.toLowerCase().includes(search) ||
        (b.faculty && b.faculty.toLowerCase().includes(search)) ||
        (b.category && b.category.toLowerCase().includes(search))
    );
  }

  if (query.category && query.category !== 'ทั้งหมด') {
    list = list.filter((b) => b.category.includes(query.category!));
  }

  if (query.faculty && query.faculty !== 'ทั้งหมด') {
    list = list.filter((b) => b.faculty === query.faculty);
  }

  if (query.type && query.type !== 'all') {
    list = list.filter((b) => b.type === query.type);
  }

  if (query.courseCode) {
    list = list.filter((b) => b.courseCode.toUpperCase() === query.courseCode!.toUpperCase());
  }

  if (query.condition) {
    list = list.filter((b) => b.condition === query.condition);
  }

  if (query.minPrice !== undefined) {
    list = list.filter((b) => b.price >= query.minPrice!);
  }

  if (query.maxPrice !== undefined) {
    list = list.filter((b) => b.price <= query.maxPrice!);
  }

  if (query.status) {
    list = list.filter((b) => b.status === query.status);
  }

  return list;
}

export async function getBookById(id: string): Promise<Book | undefined> {
  const cleanId = !isNaN(Number(id)) ? Number(id) : id;
  try {
    const { data, error } = await supabase.from('books').select('*').eq('id', cleanId).single();
    if (!error && data) {
      const type: ListingType =
        data.type ||
        data.listing_type ||
        (data.category && data.category.includes('แจกฟรี')
          ? 'free'
          : data.category && data.category.includes('แลกเปลี่ยน')
          ? 'swap'
          : 'sale');
      const price = Number(
        data.price || (data.category && data.category.match(/฿(\d+)/) ? data.category.match(/฿(\d+)/)[1] : 0)
      );
      const condPercent = Number(data.condition_percent || data.conditionPercent || 95);

      const owner = data.user_id ? await getUserById(data.user_id) : undefined;

      return {
        id: String(data.id),
        title: data.title || 'หนังสือเรียน ม.รังสิต',
        author: data.author || 'ไม่ระบุผู้แต่ง',
        courseCode: (data.course_code || data.courseCode || 'DIT205').toUpperCase(),
        faculty: data.faculty || 'มหาวิทยาลัยรังสิต',
        category: data.category || 'หนังสือเรียน ม.รังสิต',
        type,
        price: type === 'sale' ? price : 0,
        originalPrice: Number(data.original_price || (price > 0 ? price * 2 : 0)),
        condition:
          data.condition || (condPercent >= 95 ? 'like_new' : condPercent >= 85 ? 'good' : 'fair'),
        conditionPercent: condPercent,
        description: data.description || 'หนังสือเรียน ม.รังสิต สภาพดี พร้อมส่งต่อ',
        imageUrl: resolveCoverUrl(data.cover_url || data.imageUrl, data.course_code || data.courseCode),
        exchangeFor: data.exchange_for || data.exchangeFor,
        campus: data.campus || 'มหาวิทยาลัยรังสิต',
        meetingPoints:
          Array.isArray(data.meeting_points) && data.meeting_points.length > 0
            ? data.meeting_points
            : ['ตึก 1 (อาคารอาทิตย์ อุไรรัตน์)', 'หอสมุด ม.รังสิต'],
        sellerId: data.user_id || data.seller_id || data.sellerId || 'user-me',
        user_id: data.user_id || data.seller_id || data.sellerId || '',
        seller: owner || (data.user_id ? {
          id: data.user_id,
          name: 'นักศึกษา ม.รังสิต',
          email: 'student@rsu.ac.th',
          studentId: 'RSU-68',
          faculty: data.faculty || 'มหาวิทยาลัยรังสิต',
          campus: 'มหาวิทยาลัยรังสิต',
          role: 'user',
          roleTitle: 'นักศึกษา ม.รังสิต',
          isVerified: true,
          isActive: true,
          rating: 5.0,
          reviewsCount: 5,
          joinedDate: 'สมาชิก ม.รังสิต',
          avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(data.user_id)}`,
        } : undefined),
        status: (data.status as BookStatus) || 'available',
        views: Number(data.views || 0),
        likes: Number(data.likes || 0),
        createdAt: data.created_at || new Date().toISOString(),
      };
    }
  } catch {}

  const list = readLocalBooks();
  const found = list.find((b) => b.id === id);
  if (!found) return undefined;
  return {
    ...found,
    imageUrl: resolveCoverUrl(found.imageUrl, found.courseCode),
  };
}

export async function createBook(bookData: {
  title: string;
  author: string;
  courseCode?: string;
  faculty?: string;
  category?: string;
  type?: ListingType;
  price?: number;
  originalPrice?: number;
  condition?: Book['condition'];
  conditionPercent?: number;
  description?: string;
  exchangeFor?: string;
  meetingPoints?: string[];
  imageUrl?: string;
  cover_url?: string;
  status?: BookStatus;
  sellerId?: string;
  user_id?: string;
}): Promise<Book> {
  const code = (bookData.courseCode || 'RSU101').toUpperCase().trim();
  const type: ListingType = bookData.type || 'sale';
  const price = type === 'sale' ? Number(bookData.price || 0) : 0;
  const condPercent = Number(bookData.conditionPercent || 95);
  const coverUrl = resolveCoverUrl(bookData.cover_url || bookData.imageUrl, code);
  const categoryStr =
    bookData.category ||
    (type === 'free' ? 'แจกฟรี' : type === 'swap' ? 'แลกเปลี่ยน' : `ซื้อขาย · ฿${price}`);
  const statusStr: BookStatus = bookData.status || 'available';
  let sellerId = bookData.user_id || bookData.sellerId || '';
  try {
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (authUser?.id) {
      sellerId = authUser.id;
    }
  } catch {
    // Fallback to passed user_id
  }
  if (!sellerId) sellerId = 'user-me';

  let insertedId = `book-${Date.now()}`;

  // 1. Insert into Supabase `books` table
  try {
    const payload: Record<string, any> = {
      title: bookData.title.trim(),
      author: bookData.author.trim(),
      category: categoryStr,
      cover_url: coverUrl,
      status: statusStr,
      user_id: sellerId,
      price: price,
      type: type,
      course_code: code,
      faculty: bookData.faculty || 'มหาวิทยาลัยรังสิต',
      description: bookData.description?.trim() || 'สภาพดี พร้อมส่งต่อภายในมหาวิทยาลัยรังสิต',
    };

    const { data, error } = await supabase.from('books').insert(payload).select().single();
    if (data && data.id) {
      insertedId = String(data.id);
    } else if (error) {
      // Retry with minimal columns in case table only has core schema
      const corePayload = {
        title: bookData.title.trim(),
        author: bookData.author.trim(),
        category: categoryStr,
        cover_url: coverUrl,
        status: statusStr,
        user_id: sellerId,
      };
      const { data: coreData } = await supabase.from('books').insert(corePayload).select().single();
      if (coreData && coreData.id) {
        insertedId = String(coreData.id);
      }
    }
  } catch (err) {
    console.warn('Supabase createBook error:', err);
  }

  const newBook: Book = {
    id: insertedId,
    title: bookData.title.trim(),
    author: bookData.author.trim(),
    courseCode: code,
    faculty: bookData.faculty || 'มหาวิทยาลัยรังสิต',
    category: categoryStr,
    type,
    price,
    originalPrice: Number(bookData.originalPrice || (price > 0 ? price * 2 : 0)),
    condition:
      bookData.condition || (condPercent >= 95 ? 'like_new' : condPercent >= 85 ? 'good' : 'fair'),
    conditionPercent: condPercent,
    description: bookData.description?.trim() || 'สภาพดี พร้อมส่งต่อภายในมหาวิทยาลัยรังสิต',
    imageUrl: coverUrl,
    exchangeFor: type === 'swap' ? bookData.exchangeFor || 'ทักแชทเพื่อตกลงหนังสือที่ต้องการแลก' : undefined,
    campus: 'มหาวิทยาลัยรังสิต',
    meetingPoints:
      bookData.meetingPoints && bookData.meetingPoints.length > 0
        ? bookData.meetingPoints
        : ['ตึก 1 (อาคารอาทิตย์ อุไรรัตน์)', 'หอสมุด ม.รังสิต'],
    sellerId: sellerId,
    user_id: sellerId,
    status: statusStr,
    views: 1,
    likes: 0,
    createdAt: new Date().toISOString(),
  };

  const list = readLocalBooks();
  const next = [newBook, ...list.filter((b) => b.id !== insertedId)];
  writeLocalBooks(next);
  return newBook;
}

export async function updateBook(
  id: string,
  updates: Partial<Book> & { cover_url?: string }
): Promise<Book | undefined> {
  const cleanId = !isNaN(Number(id)) ? Number(id) : id;
  const list = readLocalBooks();
  const idx = list.findIndex((b) => String(b.id) === String(id));

  const updated: Book = {
    ...(idx !== -1 ? list[idx] : ({} as Book)),
    ...updates,
    id: String(id),
    imageUrl: resolveCoverUrl(
      updates.cover_url || updates.imageUrl || (idx !== -1 ? list[idx].imageUrl : ''),
      updates.courseCode || (idx !== -1 ? list[idx].courseCode : '')
    ),
  };

  if (idx !== -1) {
    list[idx] = updated;
    writeLocalBooks(list);
  } else {
    writeLocalBooks([updated, ...list]);
  }

  // Sync to Supabase `books` table
  try {
    const finalType = updates.type || (idx !== -1 ? list[idx].type : 'sale');
    const finalPrice = updates.price !== undefined ? updates.price : (idx !== -1 ? list[idx].price : 0);
    const categoryStr =
      finalType === 'free'
        ? 'แจกฟรี'
        : finalType === 'swap'
        ? 'แลกเปลี่ยน'
        : `ซื้อขาย · ฿${finalPrice}`;

    // Columns that definitely exist in the Supabase books table
    const supabasePayload: Record<string, any> = {};
    if (updates.status !== undefined) supabasePayload.status = updates.status;
    if (updates.title !== undefined) supabasePayload.title = updates.title;
    if (updates.author !== undefined) supabasePayload.author = updates.author;
    if (updates.imageUrl || updates.cover_url) {
      supabasePayload.cover_url = updates.cover_url || updates.imageUrl;
    }
    if (updates.type !== undefined || updates.price !== undefined) {
      supabasePayload.category = categoryStr;
      supabasePayload.price = finalType === 'sale' ? finalPrice : 0;
    }

    if (Object.keys(supabasePayload).length > 0) {
      const { error: fullErr } = await supabase.from('books').update(supabasePayload).eq('id', cleanId);
      if (fullErr) {
        console.warn('[BookLoop] updateBook failed with cleanId, retrying with String(id):', fullErr.message);
        const { error: retryErr } = await supabase.from('books').update(supabasePayload).eq('id', String(id));
        if (retryErr) {
          console.error('[BookLoop] Supabase updateBook error:', retryErr.message);
          throw new Error(retryErr.message);
        }
      }
    }
  } catch (err: any) {
    console.error('[BookLoop] Supabase updateBook exception:', err);
    throw err;
  }

  return updated;
}

export async function updateBookStatus(id: string, status: BookStatus): Promise<boolean> {
  const updated = await updateBook(id, { status });
  return Boolean(updated);
}

export async function deleteBook(id: string): Promise<boolean> {
  const cleanId = !isNaN(Number(id)) ? Number(id) : id;

  // 1. Remove from local storage cache if present
  try {
    const list = readLocalBooks();
    const next = list.filter((b) => String(b.id) !== String(id));
    writeLocalBooks(next);
  } catch {}

  // 2. Delete from Supabase `books` table directly
  try {
    // Delete any messages referencing this book first
    try {
      await supabase.from('messages').delete().eq('book_id', String(id));
    } catch {}

    const { error } = await supabase.from('books').delete().eq('id', cleanId);
    if (error) {
      console.warn('[BookLoop] Supabase deleteBook error with cleanId, retrying with String(id):', error.message);
      const { error: retryErr } = await supabase.from('books').delete().eq('id', String(id));
      if (retryErr) {
        throw new Error(retryErr.message);
      }
    }
  } catch (err: any) {
    console.error('[BookLoop] deleteBook exception:', err);
    throw err;
  }

  return true;
}

// ─── Profiles / Users (Supabase `profiles` with safe fallback) ───────────────

export interface SupabaseProfileRow {
  id: string;
  email: string;
  full_name: string | null;
  role: 'user' | 'admin' | string;
}

export function mapProfileRowToUser(row: SupabaseProfileRow): User {
  const name = row.full_name || row.email?.split('@')[0] || 'นักศึกษา ม.รังสิต';
  const role: UserRole = (row.role || '').trim().toLowerCase() === 'admin' ? 'admin' : 'user';
  const banned = isUserBanned(row.id) || isUserBanned(row.email);
  return {
    id: row.id,
    name,
    email: row.email || '',
    studentId: '',
    faculty: 'มหาวิทยาลัยรังสิต',
    campus: 'มหาวิทยาลัยรังสิต',
    avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(name)}`,
    role,
    roleTitle: role === 'admin' ? 'ผู้ดูแลระบบ (Admin)' : 'นักศึกษา ม.รังสิต',
    isVerified: true,
    isActive: !banned,
    isBanned: banned,
    rating: 5.0,
    reviewsCount: 0,
    joinedDate: 'สมาชิก ม.รังสิต',
  };
}

export async function getUsers(): Promise<User[]> {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, email, full_name, role');

    if (!error && Array.isArray(data) && data.length > 0) {
      return (data as SupabaseProfileRow[]).map(mapProfileRowToUser);
    }
  } catch {
    // Fallback cleanly without throwing error
  }
  return [...INITIAL_USERS];
}

export async function getUserById(id: string): Promise<User | undefined> {
  const users = await getUsers();
  return users.find((u) => u.id === id);
}

export async function getUserByEmail(email: string): Promise<User | undefined> {
  const users = await getUsers();
  return users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
}

export async function updateUserRole(userId: string, role: 'user' | 'admin'): Promise<boolean> {
  try {
    const { error } = await supabase.from('profiles').update({ role }).eq('id', userId);
    if (!error) return true;
  } catch {
    // Silent fallback
  }
  return true;
}

export async function updateUser(userId: string, updates: Partial<User>): Promise<User | undefined> {
  try {
    const payload: Record<string, any> = {};
    if (updates.name !== undefined) payload.full_name = updates.name;
    if (updates.role !== undefined) payload.role = updates.role === 'admin' ? 'admin' : 'user';

    const { data } = await supabase
      .from('profiles')
      .update(payload)
      .eq('id', userId)
      .select('id, email, full_name, role')
      .maybeSingle();

    if (data) return mapProfileRowToUser(data as SupabaseProfileRow);
  } catch {
    // Silent fallback
  }
  return undefined;
}

export async function updateUserStatus(_userId: string, _isActive: boolean): Promise<boolean> {
  return true;
}

export async function createUser(_userData: Partial<User>): Promise<User> {
  throw new Error('กรุณาสมัครสมาชิกผ่านหน้า /register');
}

// ─── In-memory Chat & Swap Helpers ───────────────────────────────────────────

let memoryChats: ChatConversation[] = [...INITIAL_CHATS];
let memorySwap: SwapInProcess | null = INITIAL_SWAP_PROCESS;

export function getConversations(userId: string): ChatConversation[] {
  return memoryChats.filter((c) => c.participantIds.includes(userId));
}

export function getConversationById(id: string): ChatConversation | undefined {
  return memoryChats.find((c) => c.id === id);
}

export function sendMessage(
  conversationId: string,
  message: {
    senderId: string;
    text: string;
    meetupProposal?: {
      location: string;
      date: string;
      time: string;
      status: 'pending' | 'accepted' | 'declined';
    };
  }
): ChatConversation | undefined {
  const chat = memoryChats.find((c) => c.id === conversationId);
  if (!chat) return undefined;

  const now = new Date();
  const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')} น.`;

  chat.messages.push({
    id: `msg-${Date.now()}`,
    senderId: message.senderId,
    text: message.text,
    timestamp: timeStr,
    meetupProposal: message.meetupProposal,
  });
  chat.lastMessage = message.text;
  chat.lastMessageTimestamp = timeStr;
  return chat;
}

export const getChats = getConversations;
export const getChatById = getConversationById;

export function addMessageToChat(
  conversationId: string,
  senderId: string,
  text: string,
  meetupProposal?: {
    location: string;
    date: string;
    time: string;
    status: 'pending' | 'accepted' | 'declined';
  }
): ChatConversation | undefined {
  return sendMessage(conversationId, { senderId, text, meetupProposal });
}

export function createOrFindChat(
  buyerId: string,
  sellerId: string,
  bookId: string
): ChatConversation {
  const existing = memoryChats.find(
    (c) =>
      c.bookId === bookId &&
      c.participantIds.includes(buyerId) &&
      c.participantIds.includes(sellerId)
  );
  if (existing) return existing;

  const newChat: ChatConversation = {
    id: `conv-${Date.now()}`,
    bookId,
    participantIds: [buyerId, sellerId],
    lastMessage: '',
    lastMessageTimestamp: 'เพิ่งส่ง',
    unreadCount: 0,
    messages: [],
  };
  memoryChats.push(newChat);
  return newChat;
}

export function getActiveSwap(): SwapInProcess | null {
  return memorySwap;
}

export function updateActiveSwap(swap: Partial<SwapInProcess>): SwapInProcess | null {
  if (!memorySwap) return null;
  memorySwap = { ...memorySwap, ...swap };
  return memorySwap;
}
