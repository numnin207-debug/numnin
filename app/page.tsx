'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  BookOpen,
  Search,
  Plus,
  MessageCircle,
  Bell,
  User as UserIcon,
  Heart,
  Eye,
  Sparkles,
  MapPin,
  Clock,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Filter,
  X,
  CheckCircle2,
  Send,
  ShieldCheck,
  Tag,
  Repeat,
  Gift,
  ArrowRight,
  SlidersHorizontal,
  LogOut,
  Info,
  Upload,
  Trash2,
  Edit3,
  Save,
} from 'lucide-react';
import { Book, User, ChatMessage, ChatConversation } from '@/lib/types';
import { INITIAL_BOOKS, RSU_MEETING_SPOTS, RSU_FACULTIES } from '@/lib/mockData';
import { useAuth } from '@/lib/authContext';
import { supabase } from '@/lib/supabase';
import { generateCoverSvgUri } from '@/lib/textbookCovers';
import {
  getBooks,
  createBook,
  updateBook,
  updateBookStatus,
  deleteBook,
  uploadBookCover,
  validateCoverFile,
  mapSupabaseRowToBook,
} from '@/lib/storage';

// ─── หมวดหมู่แถบเมนูด้านล่าง Header ──────────────────────────────────────────
const CATEGORY_TABS = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'swap', label: 'แลกเปลี่ยน' },
  { id: 'sale', label: 'ซื้อขาย' },
  { id: 'free', label: 'แจกฟรี' },
];

export default function BookLoopHomePage() {
  const router = useRouter();
  const { currentUser, isAdmin, logout, unreadCount } = useAuth();

  // Books State (Loaded from mockData + synced with LocalStorage)
  const [books, setBooks] = useState<Book[]>(INITIAL_BOOKS);
  const [loading, setLoading] = useState(false);

  // Search & Filtering State
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategoryTab, setActiveCategoryTab] = useState('all');
  const [selectedFaculty, setSelectedFaculty] = useState('ทั้งหมด');
  const [selectedCondition, setSelectedCondition] = useState('ทั้งหมด'); // 'ทั้งหมด' | '95' | '85' | '70'
  const [priceRange, setPriceRange] = useState('ทั้งหมด'); // 'ทั้งหมด' | '0-100' | '100-250' | '250+'
  const [showFilterDrawer, setShowFilterDrawer] = useState(false);

  // Selected Book Modal State (เมื่อคลิกที่เล่มหนังสือ)
  const [selectedBookModal, setSelectedBookModal] = useState<Book | null>(null);

  // Listing Modal State
  const [isListingModalOpen, setIsListingModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newAuthor, setNewAuthor] = useState('');
  const [newCourseCode, setNewCourseCode] = useState('');
  const [newCategory, setNewCategory] = useState<'หนังสือเรียน ม.รังสิต' | 'ตำราเรียนวิชาการ'>('หนังสือเรียน ม.รังสิต');
  const [newType, setNewType] = useState<'sale' | 'swap' | 'free'>('sale');
  const [newPrice, setNewPrice] = useState('150');
  const [newConditionPercent, setNewConditionPercent] = useState('95');
  const [newFaculty, setNewFaculty] = useState(RSU_FACULTIES[0]);
  const [newDescription, setNewDescription] = useState('');
  const [newMeetingSpot, setNewMeetingSpot] = useState(RSU_MEETING_SPOTS[0]);
  const [selectedCoverFile, setSelectedCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string>('');
  const [submittingListing, setSubmittingListing] = useState(false);
  const [listingError, setListingError] = useState('');

  // Owner/Admin Edit Book Modal State
  const [editingBookModal, setEditingBookModal] = useState<Book | null>(null);
  const [editBookTitle, setEditBookTitle] = useState('');
  const [editBookAuthor, setEditBookAuthor] = useState('');
  const [editBookType, setEditBookType] = useState<'sale' | 'swap' | 'free'>('sale');
  const [editBookPrice, setEditBookPrice] = useState('0');
  const [savingBookEdit, setSavingBookEdit] = useState(false);

  // Chat & Meet-up Modal State
  const [isChatModalOpen, setIsChatModalOpen] = useState(false);
  const [chatTargetBook, setChatTargetBook] = useState<Book | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInputText, setChatInputText] = useState('');
  const [selectedSpotForMeet, setSelectedSpotForMeet] = useState(RSU_MEETING_SPOTS[0]);
  const [meetDate, setMeetDate] = useState('วันนี้');
  const [meetTime, setMeetTime] = useState('15:00 น.');
  const [isDealCompleted, setIsDealCompleted] = useState(false);

  // User Profile Dropdown
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [supabaseNotice, setSupabaseNotice] = useState<string>('');

  // ── Load books directly from Supabase (status === 'available', order by id DESC, no limit) ──
  const fetchBooks = async () => {
    try {
      // ดึงจาก Supabase books จริง 100% พร้อมเชื่อมข้อมูลผู้โพสต์จาก profiles
      const list = await getBooks({ status: 'available' });
      setBooks(list);
      setSupabaseNotice('');
    } catch (err: any) {
      console.error('Fetch books exception:', err);
    }
  };

  useEffect(() => {
    // ปิดการใช้ localStorage cache เก่าทิ้งเมื่อเข้าหน้าเว็บ เพื่อให้ข้อมูลจาก Supabase แสดงผลทันที
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem('bookloop_books_v1');
      } catch {}
    }

    fetchBooks();

    const handleFocus = () => fetchBooks();
    window.addEventListener('focus', handleFocus);
    window.addEventListener('bookloop-books-updated', fetchBooks);

    // Subscribe to Supabase Realtime updates on `books` table
    const booksChannel = supabase
      .channel('bookloop-homepage-books')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'books' },
        () => {
          fetchBooks();
        }
      )
      .subscribe();

    return () => {
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('bookloop-books-updated', fetchBooks);
      supabase.removeChannel(booksChannel);
    };
  }, []);

  // ── Real-time Search & Filter Logic ──────────────────────────────────────
  const filteredBooks = books.filter((b) => {
    // 0. เฉพาะหนังสือที่มีสถานะ 'available' (พร้อมส่งต่อ) เท่านั้นที่จะแสดงบนชั้นวางหน้าหลัก
    if (b.status && b.status !== 'available') return false;

    // 1. Search Query (ชื่อหนังสือ, ผู้แต่ง, รหัสวิชา, คณะ)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchTitle = b.title.toLowerCase().includes(q);
      const matchAuthor = b.author.toLowerCase().includes(q);
      const matchCode = b.courseCode.toLowerCase().includes(q);
      const matchFaculty = b.faculty.toLowerCase().includes(q);
      if (!matchTitle && !matchAuthor && !matchCode && !matchFaculty) return false;
    }

    // 2. Category Tab Filter
    if (activeCategoryTab === 'swap' && b.type !== 'swap') return false;
    if (activeCategoryTab === 'sale' && b.type !== 'sale') return false;
    if (activeCategoryTab === 'free' && b.type !== 'free') return false;

    // 3. Faculty Filter
    if (selectedFaculty !== 'ทั้งหมด' && b.faculty !== selectedFaculty) return false;

    // 4. Condition Filter
    if (selectedCondition === '95' && b.conditionPercent < 95) return false;
    if (selectedCondition === '85' && (b.conditionPercent < 85 || b.conditionPercent >= 95)) return false;
    if (selectedCondition === '70' && b.conditionPercent < 70) return false;

    // 5. Price Range Filter
    if (priceRange === '0-100' && (b.price < 0 || b.price > 100)) return false;
    if (priceRange === '100-250' && (b.price <= 100 || b.price > 250)) return false;
    if (priceRange === '250+' && b.price <= 250) return false;

    return true;
  });

  // Shelves Segmentation for Main Shelf View
  const recommendedShelf = filteredBooks.slice(0, 15);
  const saleShelf = filteredBooks.filter((b) => b.type === 'sale').slice(0, 15);
  const swapShelf = filteredBooks.filter((b) => b.type === 'swap').slice(0, 15);
  const freeShelf = filteredBooks.filter((b) => b.type === 'free').slice(0, 15);

  // ── Open Chat for Book (Requires Login -> redirects to /chat) ───────────
  const handleOpenChat = (book: Book) => {
    setSelectedBookModal(null);
    if (!currentUser) {
      router.push('/login?reason=chat_required');
      return;
    }
    const sellerName = book.seller?.name || book.author || 'เจ้าของหนังสือ (RSU)';
    const sellerId = book.user_id || book.seller?.id || '';
    router.push(
      `/chat?bookId=${encodeURIComponent(book.id)}&title=${encodeURIComponent(book.title)}&seller=${encodeURIComponent(sellerName)}&sellerId=${encodeURIComponent(sellerId)}`
    );
  };

  // ── Send Message in Chat ────────────────────────────────────────────────
  const handleSendMessage = () => {
    if (!chatInputText.trim()) return;
    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')} น.`;
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      senderId: currentUser?.id || 'user-me',
      text: chatInputText.trim(),
      timestamp: timeStr,
    };
    setChatMessages((prev) => [...prev, newMsg]);
    setChatInputText('');
  };

  // ── Send RSU Meet-up Spot Proposal ──────────────────────────────────────
  const handleSendMeetupProposal = () => {
    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')} น.`;
    const proposalMsg: ChatMessage = {
      id: `msg-meet-${Date.now()}`,
      senderId: currentUser?.id || 'user-me',
      text: `📍 ขอนัดรับหนังสือที่: ${selectedSpotForMeet} (${meetDate} เวลา ${meetTime})`,
      timestamp: timeStr,
      meetupProposal: {
        location: selectedSpotForMeet,
        date: meetDate,
        time: meetTime,
        status: 'pending',
      },
    };
    setChatMessages((prev) => [...prev, proposalMsg]);
  };

  // ── Confirm Delivery Success (เฉพาะเจ้าของโพสต์เท่านั้น) ────────────────
  const handleConfirmDelivery = async () => {
    const ownerId = chatTargetBook?.user_id || chatTargetBook?.sellerId || chatTargetBook?.seller?.id || '';
    if (!currentUser?.id || !ownerId || String(ownerId) !== String(currentUser.id)) {
      alert('เฉพาะเจ้าของโพสต์หนังสือเท่านั้นที่สามารถยืนยันการส่งมอบสำเร็จได้');
      return;
    }
    setIsDealCompleted(true);
    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')} น.`;
    const doneMsg: ChatMessage = {
      id: `msg-done-${Date.now()}`,
      senderId: 'system',
      text: '🎉 ยืนยันการส่งมอบหนังสือสำเร็จเรียบร้อยแล้ว ขอบคุณที่ร่วมส่งต่อโอกาสทางการศึกษาใน ม.รังสิต!',
      timestamp: timeStr,
      isSystem: true,
    };
    setChatMessages((prev) => [...prev, doneMsg]);

    if (chatTargetBook) {
      setBooks((prev) =>
        prev.map((b) => (b.id === chatTargetBook.id ? { ...b, status: 'completed' } : b))
      );
      try {
        await updateBookStatus(chatTargetBook.id, 'completed');
      } catch (err) {
        console.error('Failed to update status on Supabase:', err);
      }
    }
  };

  // ── Handle Cover Image Selection (รองรับกล้องมือถือ + เช็กขนาดไม่เกิน 5 MB) ──
  const handleCoverFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validationError = validateCoverFile(file);
    if (validationError) {
      setListingError(validationError);
      alert(`⚠️ ${validationError}`);
      e.target.value = '';
      return;
    }

    setListingError('');
    setSelectedCoverFile(file);
    const previewUrl = URL.createObjectURL(file);
    setCoverPreview(previewUrl);
  };

  // ── Submit New Book Listing to Supabase (`books` + `book-covers`) ───────
  const handleCreateListing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      window.location.href = '/login';
      return;
    }
    if (!newTitle.trim() || !newAuthor.trim()) return;

    setSubmittingListing(true);
    setListingError('');

    try {
      const code = newCourseCode.trim() ? newCourseCode.toUpperCase().trim() : 'RSU101';
      let coverUrl = generateCoverSvgUri(code);

      const { data: { user: authUser } } = await supabase.auth.getUser();
      const ownerId = authUser?.id || currentUser.id;

      // Upload cover image file to Supabase Storage bucket `book-covers`
      if (selectedCoverFile) {
        coverUrl = await uploadBookCover(selectedCoverFile, ownerId);
      }

      const createdBook = await createBook({
        title: newTitle.trim(),
        author: newAuthor.trim(),
        courseCode: code,
        faculty: newFaculty,
        category: newCategory,
        type: newType,
        price: newType === 'sale' ? Number(newPrice || 0) : 0,
        conditionPercent: Number(newConditionPercent || 95),
        description: newDescription.trim() || 'สภาพดี นัดรับได้ใน ม.รังสิต',
        meetingPoints: [newMeetingSpot],
        cover_url: coverUrl,
        status: 'available',
        user_id: ownerId,
      });

      setBooks((prev) => [{ ...createdBook, seller: currentUser }, ...prev]);
      setIsListingModalOpen(false);

      // Reset Form
      setNewTitle('');
      setNewAuthor('');
      setNewCourseCode('');
      setNewDescription('');
      setSelectedCoverFile(null);
      setCoverPreview('');
    } catch (err: any) {
      setListingError(err.message || 'ไม่สามารถลงประกาศได้ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setSubmittingListing(false);
    }
  };

  // ── Owner / Admin Delete Book from Supabase ─────────────────────────────
  const handleDeleteOwnedBook = async (bookId: string) => {
    try {
      await deleteBook(bookId);
      setBooks((prev) => prev.filter((b) => b.id !== bookId));
      setSelectedBookModal(null);
    } catch (err: any) {
      alert(err.message || 'ไม่สามารถลบหนังสือได้');
    }
  };

  // ── Owner / Admin Open Edit Book Modal ──────────────────────────────────
  const handleOpenEditOwnedBook = (book: Book) => {
    setSelectedBookModal(null);
    setEditingBookModal(book);
    setEditBookTitle(book.title);
    setEditBookAuthor(book.author);
    setEditBookType(book.type);
    setEditBookPrice(String(book.price || 0));
  };

  // ── Owner / Admin Save Edit Book to Supabase ────────────────────────────
  const handleSaveEditOwnedBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBookModal) return;

    try {
      setSavingBookEdit(true);
      const parsedPrice = editBookType === 'sale' ? Math.max(0, Number(editBookPrice || 0)) : 0;
      const updated = await updateBook(editingBookModal.id, {
        title: editBookTitle.trim(),
        author: editBookAuthor.trim(),
        type: editBookType,
        price: parsedPrice,
      });
      if (updated) {
        setBooks((prev) =>
          prev.map((b) => (b.id === editingBookModal.id ? { ...b, ...updated, seller: b.seller } : b))
        );
        alert(`✓ บันทึกการแก้ไขราคาและข้อมูลหนังสือเรียบร้อยแล้ว (ราคาใหม่: ฿${parsedPrice})`);
      }
      setEditingBookModal(null);
    } catch (err: any) {
      alert(err.message || 'ไม่สามารถแก้ไขข้อมูลหนังสือได้');
    } finally {
      setSavingBookEdit(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col font-sans select-none bg-light-oak">

      {/* ══════════════════════════════════════════════════════════════════════
          1. HEADER (แถบเมนูด้านบน - DARK WOOD TEXTURE · รองรับทุกหน้าจอมือถือ)
      ══════════════════════════════════════════════════════════════════════ */}
      <header className="bg-dark-wood sticky top-0 z-40 border-b border-[#3D2517]">
        {/* Main Header Bar */}
        <div className="max-w-7xl mx-auto px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4 py-2.5 sm:py-3">

          {/* ด้านซ้าย: โลโก้ "BookLoop" โมเดิร์น ขาว + ส้มทอง */}
          <Link href="/" className="flex items-center gap-2 sm:gap-2.5 shrink-0 group">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-[#E58A2B] via-[#C97217] to-[#A45708] flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform border border-amber-400/30">
              <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            <div>
              <span className="text-lg sm:text-2xl font-black tracking-tight text-white leading-none block">
                Book<span className="text-[#E58A2B]">Loop</span>
              </span>
              <span className="hidden xs:block sm:block text-[9px] sm:text-[10px] text-amber-200/80 font-medium tracking-wider uppercase">
                Rangsit University
              </span>
            </div>
          </Link>

          {/* ตรงกลาง (Desktop / Tablet): ช่องค้นหา (Search Bar) Real-time */}
          <div className="hidden md:block flex-1 max-w-xl mx-2 lg:mx-4 relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาชื่อหนังสือ, ผู้แต่ง, รหัสวิชา (เช่น DIT205, RSU101), หรือคณะ..."
              className="w-full pl-10 pr-10 py-2.5 rounded-full bg-[#180D08]/80 border border-[#4A2D1C] text-sm text-[#FAF5E8] placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#E58A2B]/50 focus:border-[#E58A2B] transition-all shadow-inner"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* ด้านขวา: Admin Dashboard (เฉพาะ admin), ปุ่มลงประกาศ, ไอคอนแชท, โปรไฟล์ผู้ใช้ */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* ปุ่มเมนู Admin Dashboard — แสดงเฉพาะเมื่อ role === 'admin' */}
            {isAdmin && (
              <Link
                href="/admin"
                className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-full bg-red-600 hover:bg-red-500 text-white text-xs font-bold shadow-lg shadow-red-900/30 transition-all border border-red-400/40 whitespace-nowrap"
                title="Admin Dashboard"
              >
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span className="hidden lg:inline">Admin Dashboard</span>
                <span className="hidden sm:inline lg:hidden">Admin</span>
              </Link>
            )}

            {/* Filter Toggle Button */}
            <button
              onClick={() => setShowFilterDrawer(!showFilterDrawer)}
              className={`p-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all ${showFilterDrawer || selectedFaculty !== 'ทั้งหมด' || priceRange !== 'ทั้งหมด'
                ? 'bg-[#E58A2B] text-white border-[#E58A2B]'
                : 'bg-[#1D100A] text-stone-300 border-[#4A2D1C] hover:bg-[#2A180F]'
                }`}
              title="ตัวกรองหนังสือ"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span className="hidden lg:inline">ตัวกรอง</span>
            </button>

            {/* ปุ่ม "โพสต์ของฉัน" — แสดงเมื่อผู้ใช้ล็อกอินแล้ว */}
            {currentUser && (
              <Link
                href="/my-posts"
                className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-full bg-[#1D100A] hover:bg-[#2A180F] border border-[#4A2D1C] hover:border-[#E58A2B] text-[#F5EDD0] hover:text-white text-xs font-bold transition-all whitespace-nowrap"
                title="จัดการประกาศหนังสือของฉัน"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#E58A2B] shrink-0" />
                <span>โพสต์ของฉัน</span>
              </Link>
            )}

            {/* ปุ่มลงประกาศหนังสือ (+ ลงประกาศ) */}
            <button
              onClick={() => {
                if (!currentUser) {
                  router.push('/login?reason=post_required');
                } else {
                  setIsListingModalOpen(true);
                }
              }}
              className="flex items-center gap-1 sm:gap-1.5 px-3 sm:px-4 py-2 rounded-full bg-gradient-to-r from-[#E58A2B] to-[#C97217] hover:from-[#d67b1f] hover:to-[#b66512] text-white text-xs sm:text-sm font-bold shadow-lg shadow-[#E58A2B]/20 hover:shadow-xl hover:shadow-[#E58A2B]/30 transition-all border border-amber-400/30 whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>ลงประกาศ</span>
            </button>

            {/* ไอคอนแจ้งเตือนแชทนัดรับ พร้อมตัวเลขแจ้งเตือนสีแดง Real-time (Notification Badge) */}
            <button
              onClick={() => {
                if (!currentUser) {
                  router.push('/login?reason=chat_required');
                } else {
                  router.push('/chat');
                }
              }}
              className="p-2 sm:p-2.5 rounded-full bg-[#1D100A] hover:bg-[#2A180F] border border-[#4A2D1C] text-stone-300 hover:text-white transition-colors relative shrink-0"
              title="แชทนัดรับหนังสือ"
            >
              <MessageCircle className="w-4 h-4 text-[#E58A2B]" />
              {unreadCount > 0 ? (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-black flex items-center justify-center shadow-lg border border-red-400 animate-pulse">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              ) : null}
            </button>

            {/* เมนูโปรไฟล์ผู้ใช้ (เข้าสู่ระบบ / สมัครสมาชิก หรือ Avatar) */}
            {currentUser ? (
              <div className="relative">
                <button
                  onClick={() => setShowProfileMenu(!showProfileMenu)}
                  className="flex items-center gap-1.5 sm:gap-2 p-1 sm:p-1.5 rounded-full bg-[#1D100A] border border-[#4A2D1C] hover:border-[#E58A2B] transition-all"
                >
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="w-7 h-7 rounded-full bg-stone-700 object-cover"
                  />
                  <span className="text-xs font-bold text-stone-200 hidden lg:inline max-w-[100px] truncate pr-1">
                    {currentUser.name}
                  </span>
                </button>

                {/* Dropdown Menu */}
                {showProfileMenu && (
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-[#1D100A] border border-[#4A2D1C] shadow-2xl p-2 z-50 text-xs">
                    <div className="p-2.5 border-b border-[#351E13]">
                      <p className="font-bold text-white truncate">{currentUser.name}</p>
                      <p className="text-[11px] text-stone-400 truncate">{currentUser.email}</p>
                      <span
                        className={`inline-block mt-1 text-[10px] px-2 py-0.5 rounded-full font-bold ${
                          isAdmin
                            ? 'bg-red-500/20 text-red-400'
                            : 'bg-[#E58A2B]/20 text-[#E58A2B]'
                        }`}
                      >
                        {isAdmin ? 'สิทธิ์: Admin' : `รหัส: ${currentUser.studentId || 'ม.รังสิต'}`}
                      </span>
                    </div>
                    <Link
                      href="/my-posts"
                      onClick={() => setShowProfileMenu(false)}
                      className="w-full text-left p-2 rounded-xl text-[#F5EDD0] hover:bg-[#E58A2B]/15 hover:text-[#F5B865] transition-colors flex items-center gap-2 mt-1 font-bold"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-[#E58A2B]" />
                      <span>โพสต์ของฉัน</span>
                    </Link>
                    {isAdmin && (
                      <Link
                        href="/admin"
                        onClick={() => setShowProfileMenu(false)}
                        className="w-full text-left p-2 rounded-xl text-amber-300 hover:bg-amber-500/10 transition-colors flex items-center gap-2 mt-1 font-bold"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Admin Dashboard</span>
                      </Link>
                    )}
                    <button
                      onClick={() => {
                        logout();
                        setShowProfileMenu(false);
                      }}
                      className="w-full text-left p-2 rounded-xl text-red-400 hover:bg-red-500/10 transition-colors flex items-center gap-2 mt-1"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>ออกจากระบบ</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Link
                  href="/login"
                  className="px-2.5 sm:px-3.5 py-1.5 rounded-full text-xs font-bold text-[#F5EDD0] hover:text-white border border-[#4A2D1C] hover:border-amber-400/40 bg-[#1D100A] transition-all whitespace-nowrap"
                >
                  เข้าสู่ระบบ
                </Link>
                <Link
                  href="/register"
                  className="hidden sm:inline-block px-3.5 py-1.5 rounded-full text-xs font-bold text-[#24140E] bg-[#E58A2B] hover:bg-[#d67b1f] transition-all whitespace-nowrap"
                >
                  สมัครสมาชิก
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Search Bar Row (แสดงเฉพาะหน้าจอมือถือ < 768px เพื่อไม่ให้เบียดแถบด้านบน) */}
        <div className="md:hidden px-3 pb-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาชื่อหนังสือ, ผู้แต่ง, รหัสวิชา..."
              className="w-full pl-10 pr-9 py-2 rounded-full bg-[#180D08]/90 border border-[#4A2D1C] text-xs text-[#FAF5E8] placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#E58A2B]/50 focus:border-[#E58A2B] transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* แถบหมวดหมู่ด้านล่าง Header: เมนูสีส้ม/ครีม */}
        <div className="border-t border-[#351E13] bg-[#1A0E08]/90">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-2 overflow-x-auto no-scrollbar py-2">
            {CATEGORY_TABS.map((tab) => {
              const isActive = activeCategoryTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveCategoryTab(tab.id)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${isActive
                    ? 'bg-[#E58A2B] text-[#24140E] shadow-md shadow-[#E58A2B]/20 scale-105'
                    : 'text-[#F5EDD0]/80 hover:text-[#E58A2B] hover:bg-white/5'
                    }`}
                >
                  {tab.id === 'swap' && <Repeat className="w-3 h-3" />}
                  {tab.id === 'sale' && <Tag className="w-3 h-3" />}
                  {tab.id === 'free' && <Gift className="w-3 h-3" />}
                  <span>{tab.label}</span>
                </button>
              );
            })}

            {/* ปุ่ม "โพสต์ของฉัน" บนแถบเมนูมือถือ (แสดงเมื่อผู้ใช้ล็อกอินแล้ว) */}
            {currentUser && (
              <Link
                href="/my-posts"
                className="sm:hidden ml-auto shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap bg-[#2B170E] hover:bg-[#3A2016] text-[#F5B865] border border-[#E58A2B]/50 flex items-center gap-1.5 shadow-sm transition-all"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#E58A2B]" />
                <span>โพสต์ของฉัน</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* ══════════════════════════════════════════════════════════════════════
          FILTER DRAWER (ตัวกรองละเอียด: คณะ, ช่วงราคา, สภาพหนังสือ)
      ══════════════════════════════════════════════════════════════════════ */}
      {showFilterDrawer && (
        <div className="bg-[#24140E] border-b border-[#4A2D1C] px-4 sm:px-6 py-4 text-white shadow-xl animate-fadeIn">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs">
            {/* Filter by Faculty */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-stone-400 font-bold shrink-0">คณะ/วิทยาลัย:</span>
              <select
                value={selectedFaculty}
                onChange={(e) => setSelectedFaculty(e.target.value)}
                className="py-1.5 px-3 rounded-xl bg-[#140B07] border border-[#4A2D1C] text-stone-200 focus:outline-none focus:border-[#E58A2B]"
              >
                <option value="ทั้งหมด">ทุกคณะใน ม.รังสิต</option>
                {RSU_FACULTIES.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>

            {/* Filter by Price Range */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-stone-400 font-bold shrink-0">ช่วงราคา:</span>
              {[
                { id: 'ทั้งหมด', label: 'ทั้งหมด' },
                { id: '0-100', label: 'ไม่เกิน ฿100' },
                { id: '100-250', label: '฿100 - ฿250' },
                { id: '250+', label: '฿250 ขึ้นไป' },
              ].map((p) => (
                <button
                  key={p.id}
                  onClick={() => setPriceRange(p.id)}
                  className={`px-3 py-1 rounded-lg border transition-all ${priceRange === p.id
                    ? 'bg-[#E58A2B] text-[#24140E] font-bold border-[#E58A2B]'
                    : 'bg-[#140B07] text-stone-300 border-[#4A2D1C] hover:border-stone-500'
                    }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Filter by Condition */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-stone-400 font-bold shrink-0">สภาพหนังสือ:</span>
              {[
                { id: 'ทั้งหมด', label: 'ทั้งหมด' },
                { id: '95', label: 'ดีเยี่ยม (95%+)' },
                { id: '85', label: 'ดีมาก (85%+)' },
                { id: '70', label: 'พอใช้ (70%+)' },
              ].map((c) => (
                <button
                  key={c.id}
                  onClick={() => setSelectedCondition(c.id)}
                  className={`px-3 py-1 rounded-lg border transition-all ${selectedCondition === c.id
                    ? 'bg-[#E58A2B] text-[#24140E] font-bold border-[#E58A2B]'
                    : 'bg-[#140B07] text-stone-300 border-[#4A2D1C] hover:border-stone-500'
                    }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            {/* Reset Filters */}
            <button
              onClick={() => {
                setSelectedFaculty('ทั้งหมด');
                setPriceRange('ทั้งหมด');
                setSelectedCondition('ทั้งหมด');
                setSearchQuery('');
                setActiveCategoryTab('all');
              }}
              className="text-amber-400 hover:underline font-bold"
            >
              รีเซ็ตตัวกรองทั้งหมด ×
            </button>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          2. MAIN CONTENT (ชั้นวางหนังสือไม้จริง - LIGHT OAK WOOD TEXTURE)
      ══════════════════════════════════════════════════════════════════════ */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 space-y-12 relative">

        {/* Supabase Notice Banner (แสดงเฉพาะเมื่อพบปัญหาเรื่องสิทธิ์) */}
        {supabaseNotice && (
          <div className="p-4 rounded-2xl bg-amber-950/90 border border-amber-500/60 text-amber-200 text-xs flex items-center justify-between shadow-xl animate-fadeIn">
            <div className="flex items-center gap-2.5">
              <Info className="w-5 h-5 text-amber-400 shrink-0" />
              <span>{supabaseNotice}</span>
            </div>
            <button
              onClick={() => setSupabaseNotice('')}
              className="text-amber-400 hover:text-white p-1 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Banner ข้อมูลแนะนำ BookLoop RSU - ดีไซน์ป้ายไม้ (Wooden Signboard) */}
        <div className="wooden-signboard-banner rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-2xl">
          {/* สลักหมุดทองเหลืองทั้ง 4 มุมป้ายไม้ */}
          <div className="absolute top-3.5 left-3.5 brass-rivet scale-125" />
          <div className="absolute top-3.5 right-3.5 brass-rivet scale-125" />
          <div className="absolute bottom-3.5 left-3.5 brass-rivet scale-125" />
          <div className="absolute bottom-3.5 right-3.5 brass-rivet scale-125" />

          <div className="absolute top-0 right-0 w-80 h-80 bg-[#E58A2B]/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/40 border border-[#8B5026] text-[#F5EDD0] text-xs font-semibold mb-3">
                <MapPin className="w-3.5 h-3.5 text-[#E58A2B]" />
                ตลาดหนังสือมือสองสำหรับนักศึกษามหาวิทยาลัยรังสิต
              </div>
              <h1 className="text-2xl sm:text-3xl font-black wooden-carved-text tracking-tight">
                ชั้นวางหนังสือส่งต่อความรู้ <span className="text-[#F5B865]">แห่ง ม.รังสิต</span>
              </h1>
              <p className="text-xs sm:text-sm text-[#DFC299] mt-2 leading-relaxed">
                ส่งต่อหนังสือเรียน มหาวิทยาลัยรังสิต นัดรับง่าย ปลอดภัย ภายในจุดนัดหมายมาตรฐานทั่ว ม.รังสิต
              </p>
            </div>

            {/* อินโฟกราฟฟิกหนังสือเป็นกองหลายเล่มน่ารักๆ (Cute Stack of Books Infographic) */}
            <div className="shrink-0 flex items-center justify-center p-1 group">
              <div className="relative">
                {/* แสงเรืองทองนุ่มนวลด้านหลัง */}
                <div className="absolute inset-0 bg-gradient-to-tr from-[#E58A2B]/20 via-[#F5B865]/15 to-transparent rounded-full blur-xl scale-125 pointer-events-none" />

                <svg
                  viewBox="0 0 260 150"
                  className="w-56 sm:w-64 h-auto drop-shadow-[0_12px_20px_rgba(0,0,0,0.55)] transition-transform duration-300 group-hover:scale-105"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <defs>
                    <radialGradient id="cute-shadow-base" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#0B0503" stopOpacity="0.75" />
                      <stop offset="60%" stopColor="#1A0D07" stopOpacity="0.35" />
                      <stop offset="100%" stopColor="#24140E" stopOpacity="0" />
                    </radialGradient>

                    {/* Book 1 (Navy/Teal) */}
                    <linearGradient id="cute-book-navy" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#2A4563" />
                      <stop offset="50%" stopColor="#1E334D" />
                      <stop offset="100%" stopColor="#132133" />
                    </linearGradient>

                    {/* Book 2 (Crimson/Burgundy) */}
                    <linearGradient id="cute-book-crimson" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#D94A38" />
                      <stop offset="50%" stopColor="#B33322" />
                      <stop offset="100%" stopColor="#821E12" />
                    </linearGradient>

                    {/* Book 3 (Emerald Green) */}
                    <linearGradient id="cute-book-emerald" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#2FA866" />
                      <stop offset="50%" stopColor="#207A48" />
                      <stop offset="100%" stopColor="#145230" />
                    </linearGradient>

                    {/* Book 4 (RSU Gold/Amber) */}
                    <linearGradient id="cute-book-amber" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#F5AC3A" />
                      <stop offset="50%" stopColor="#D98218" />
                      <stop offset="100%" stopColor="#A85B08" />
                    </linearGradient>

                    {/* Book 5 (Pastel Plum / Lavender) */}
                    <linearGradient id="cute-book-plum" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#9B6BC9" />
                      <stop offset="50%" stopColor="#7E47B0" />
                      <stop offset="100%" stopColor="#5B2E85" />
                    </linearGradient>

                    {/* Cream Paper Pages */}
                    <linearGradient id="cute-pages-cream" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#ECE3CF" />
                      <stop offset="85%" stopColor="#FAF5E8" />
                      <stop offset="100%" stopColor="#E2D4BB" />
                    </linearGradient>

                    {/* Gold Foil Accent */}
                    <linearGradient id="cute-gold-foil" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#FFE082" />
                      <stop offset="50%" stopColor="#FFC107" />
                      <stop offset="100%" stopColor="#FFA000" />
                    </linearGradient>
                  </defs>

                  {/* Ground Shadow */}
                  <ellipse cx="130" cy="142" rx="105" ry="8" fill="url(#cute-shadow-base)" />

                  {/* ─── BOOK 1 (Bottom, Large Navy Blue) ─── */}
                  <g id="book-1">
                    <rect x="25" y="118" width="205" height="20" rx="3" fill="#132133" />
                    <rect x="36" y="121" width="186" height="14" rx="1.5" fill="url(#cute-pages-cream)" />
                    <line x1="45" y1="125" x2="216" y2="125" stroke="#C9B89A" strokeWidth="0.8" opacity="0.6" />
                    <line x1="45" y1="128" x2="216" y2="128" stroke="#C9B89A" strokeWidth="0.8" opacity="0.6" />
                    <line x1="45" y1="131" x2="216" y2="131" stroke="#C9B89A" strokeWidth="0.8" opacity="0.6" />
                    <rect x="24" y="117" width="24" height="22" rx="2" fill="url(#cute-book-navy)" />
                    <line x1="26" y1="121" x2="46" y2="121" stroke="url(#cute-gold-foil)" strokeWidth="1.5" strokeLinecap="round" />
                    <line x1="26" y1="135" x2="46" y2="135" stroke="url(#cute-gold-foil)" strokeWidth="1.5" strokeLinecap="round" />
                    <line x1="28" y1="118" x2="28" y2="138" stroke="rgba(255,255,255,0.25)" strokeWidth="1" />
                  </g>

                  {/* ─── BOOK 2 (Crimson Red, with amber bookmark ribbon) ─── */}
                  <g id="book-2">
                    <rect x="35" y="96" width="190" height="21" rx="3" fill="#821E12" />
                    <rect x="46" y="99" width="172" height="15" rx="1.5" fill="url(#cute-pages-cream)" />
                    <line x1="56" y1="103" x2="212" y2="103" stroke="#C9B89A" strokeWidth="0.8" opacity="0.6" />
                    <line x1="56" y1="107" x2="212" y2="107" stroke="#C9B89A" strokeWidth="0.8" opacity="0.6" />
                    <line x1="56" y1="110" x2="212" y2="110" stroke="#C9B89A" strokeWidth="0.8" opacity="0.6" />
                    <rect x="34" y="95" width="24" height="23" rx="2" fill="url(#cute-book-crimson)" />
                    <circle cx="46" cy="106" r="3.5" fill="url(#cute-gold-foil)" />
                    {/* Ribbon */}
                    <path d="M190 114 Q192 128 195 136 L199 133 L203 136 Q200 128 198 114 Z" fill="#F5AC3A" />
                  </g>

                  {/* ─── BOOK 3 (Emerald Green) ─── */}
                  <g id="book-3">
                    <rect x="28" y="74" width="180" height="21" rx="3" fill="#145230" />
                    <rect x="38" y="77" width="163" height="15" rx="1.5" fill="url(#cute-pages-cream)" />
                    <line x1="48" y1="81" x2="195" y2="81" stroke="#C9B89A" strokeWidth="0.8" opacity="0.6" />
                    <line x1="48" y1="85" x2="195" y2="85" stroke="#C9B89A" strokeWidth="0.8" opacity="0.6" />
                    <line x1="48" y1="88" x2="195" y2="88" stroke="#C9B89A" strokeWidth="0.8" opacity="0.6" />
                    <rect x="27" y="73" width="23" height="23" rx="2" fill="url(#cute-book-emerald)" />
                    <line x1="29" y1="78" x2="48" y2="78" stroke="rgba(255,255,255,0.4)" strokeWidth="1" strokeLinecap="round" />
                    <line x1="29" y1="91" x2="48" y2="91" stroke="rgba(255,255,255,0.4)" strokeWidth="1" strokeLinecap="round" />
                  </g>

                  {/* ─── BOOK 4 (Warm Amber/RSU Gold, with blue ribbon) ─── */}
                  <g id="book-4">
                    <rect x="42" y="52" width="170" height="21" rx="3" fill="#A85B08" />
                    <rect x="52" y="55" width="153" height="15" rx="1.5" fill="url(#cute-pages-cream)" />
                    <line x1="62" y1="59" x2="198" y2="59" stroke="#C9B89A" strokeWidth="0.8" opacity="0.6" />
                    <line x1="62" y1="63" x2="198" y2="63" stroke="#C9B89A" strokeWidth="0.8" opacity="0.6" />
                    <line x1="62" y1="66" x2="198" y2="66" stroke="#C9B89A" strokeWidth="0.8" opacity="0.6" />
                    <rect x="41" y="51" width="23" height="23" rx="2" fill="url(#cute-book-amber)" />
                    <polygon points="52.5,58 56.5,62.5 52.5,67 48.5,62.5" fill="#FFF5DB" />
                    {/* Blue Ribbon */}
                    <path d="M175 70 Q177 84 180 92 L184 89 L188 92 Q185 84 183 70 Z" fill="#3B82F6" />
                  </g>

                  {/* ─── BOOK 5 (Top, Lavender Plum) ─── */}
                  <g id="book-5">
                    <rect x="50" y="31" width="155" height="20" rx="3" fill="#5B2E85" />
                    <rect x="60" y="34" width="138" height="14" rx="1.5" fill="url(#cute-pages-cream)" />
                    <line x1="70" y1="38" x2="192" y2="38" stroke="#C9B89A" strokeWidth="0.8" opacity="0.6" />
                    <line x1="70" y1="41" x2="192" y2="41" stroke="#C9B89A" strokeWidth="0.8" opacity="0.6" />
                    <line x1="70" y1="44" x2="192" y2="44" stroke="#C9B89A" strokeWidth="0.8" opacity="0.6" />
                    <rect x="49" y="30" width="22" height="22" rx="2" fill="url(#cute-book-plum)" />
                    <circle cx="60" cy="41" r="3" fill="url(#cute-gold-foil)" />
                  </g>

                  {/* ─── ต้นอ่อนแห่งปัญญา (Knowledge Sprout 🌱) ─── */}
                  <g id="cute-sprout" transform="translate(165, 14)">
                    <path d="M6 18 Q6 10 9 6" stroke="#22C55E" strokeWidth="2.5" strokeLinecap="round" />
                    <path d="M7 11 C2 9 0 5 4 3 C9 2 9 7 7 11 Z" fill="#4ADE80" />
                    <path d="M8 8 C13 7 15 3 11 1 C7 0 7 5 8 8 Z" fill="#22C55E" />
                  </g>

                  {/* ─── แว่นตากลมสุดน่ารัก (Cute Round Glasses 👓) ─── */}
                  <g id="cute-glasses" transform="translate(85, 16)">
                    <circle cx="16" cy="11" r="10.5" stroke="#F5AC3A" strokeWidth="2.5" fill="rgba(255,255,255,0.45)" />
                    <circle cx="16" cy="11" r="9.5" stroke="#FFF7ED" strokeWidth="1" fill="none" opacity="0.7" />
                    <path d="M12 6 A 7 7 0 0 1 19 6" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
                    <path d="M26.5 10 Q32 7 37.5 10" stroke="#F5AC3A" strokeWidth="2.2" strokeLinecap="round" fill="none" />
                    <circle cx="48" cy="11" r="10.5" stroke="#F5AC3A" strokeWidth="2.5" fill="rgba(255,255,255,0.45)" />
                    <circle cx="48" cy="11" r="9.5" stroke="#FFF7ED" strokeWidth="1" fill="none" opacity="0.7" />
                    <path d="M44 6 A 7 7 0 0 1 51 6" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
                    <path d="M5.5 11 Q2 12 0 15" stroke="#F5AC3A" strokeWidth="2" strokeLinecap="round" />
                    <path d="M58.5 11 Q62 12 64 15" stroke="#F5AC3A" strokeWidth="2" strokeLinecap="round" />
                  </g>

                  {/* ─── ประกายดาวระยิบระยับ (Floating Stars & Sparkles ✨) ─── */}
                  <path d="M22 45 L25 52 L32 55 L25 58 L22 65 L19 58 L12 55 L19 52 Z" fill="#FDE047" opacity="0.9" />
                  <path d="M228 32 L230 37 L235 39 L230 41 L228 46 L226 41 L221 39 L226 37 Z" fill="#FDE047" opacity="0.85" />
                  <circle cx="218" cy="62" r="2.5" fill="#FFFBEB" opacity="0.8" />
                  <circle cx="28" cy="80" r="2" fill="#FFFBEB" opacity="0.7" />
                  <circle cx="238" cy="88" r="3" fill="#FDE68A" opacity="0.85" />
                  <path d="M242 110 L243.5 113.5 L247 115 L243.5 116.5 L242 120 L240.5 116.5 L237 115 L240.5 113.5 Z" fill="#FBBF24" opacity="0.75" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* ── หากมีการค้นหา หรือ กรองข้อมูล ให้แสดงเป็นผลลัพธ์การค้นหา ── */}
        {(searchQuery.trim() || activeCategoryTab !== 'all' || selectedFaculty !== 'ทั้งหมด' || priceRange !== 'ทั้งหมด' || selectedCondition !== 'ทั้งหมด') ? (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="wooden-sign-plaque">
                <span className="brass-rivet" />
                <h2 className="text-sm sm:text-base font-black wooden-carved-text flex items-center gap-2">
                  <span>ผลการค้นหาหนังสือ</span>
                  <span className="text-[11px] px-2 py-0.5 rounded-md bg-black/40 text-amber-200 border border-amber-900/40">
                    พบ {filteredBooks.length} เล่ม
                  </span>
                </h2>
                <span className="brass-rivet" />
              </div>
            </div>

            {filteredBooks.length === 0 ? (
              <div className="text-center py-16 bg-white/70 rounded-3xl border border-[#D5B892] p-8 shadow-sm">
                <BookOpen className="w-12 h-12 text-stone-400 mx-auto mb-3" />
                <p className="text-base font-bold text-[#24140E]">ไม่พบหนังสือที่ตรงกับเงื่อนไขการค้นหา</p>
                <p className="text-xs text-stone-500 mt-1">ลองเปลี่ยนคำค้นหา หรือรีเซ็ตตัวกรอง</p>
              </div>
            ) : (
              /* Wooden Shelf Container for Search Results */
              <div className="p-6 pt-8 rounded-3xl bg-[#CBA67C] border border-[#A67848] shadow-inner relative overflow-hidden">
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6 gap-y-10">
                  {filteredBooks.map((book) => (
                    <ShelfBookItem
                      key={book.id}
                      book={book}
                      onSelect={(b) => setSelectedBookModal(b)}
                      onChat={handleOpenChat}
                    />
                  ))}
                </div>
                {/* Floor shelf plank */}
                <div className="wooden-shelf-plank mt-6 -mx-6" />
              </div>
            )}
          </section>
        ) : books.length === 0 ? (
          <div className="text-center py-20 bg-white/75 rounded-3xl border border-[#D5B892] p-8 shadow-sm">
            <BookOpen className="w-12 h-12 text-[#E58A2B] mx-auto mb-3 opacity-80" />
            <p className="text-base font-black text-[#24140E]">ยังไม่มีหนังสือบนชั้นวางในขณะนี้</p>
            <p className="text-xs text-stone-500 mt-1 mb-5">
              เริ่มต้นเป็นคนแรกที่ส่งต่อหนังสือเรียนในมหาวิทยาลัยรังสิต
            </p>
            <button
              onClick={() => {
                if (!currentUser) {
                  router.push('/login?reason=post_required');
                } else {
                  setIsListingModalOpen(true);
                }
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#E58A2B] to-[#C97217] text-white text-xs font-bold shadow-lg"
            >
              <Plus className="w-4 h-4" />
              <span>ลงประกาศหนังสือเล่มแรก</span>
            </button>
          </div>
        ) : (
          /* ── โหมดแสดงผลปกติ: แบ่งเป็นชั้นวางไม้แนวนอน 4 ชั้น (Wooden Shelves) ── */
          <div className="space-y-14">

            {/* ชั้นที่ 1: แนะนำสำหรับคุณ */}
            <ShelfRowSection
              title="ชั้นหนังสือแนะนำสำหรับคุณ"
              books={recommendedShelf}
              onSelect={(b) => setSelectedBookModal(b)}
              onChat={handleOpenChat}
            />

            {/* ชั้นที่ 2: ซื้อขาย */}
            <ShelfRowSection
              title="ชั้นวางซื้อขาย"
              books={saleShelf}
              onSelect={(b) => setSelectedBookModal(b)}
              onChat={handleOpenChat}
            />

            {/* ชั้นที่ 3: แลกเปลี่ยน */}
            <ShelfRowSection
              title="ชั้นวางแลกเปลี่ยน"
              books={swapShelf}
              onSelect={(b) => setSelectedBookModal(b)}
              onChat={handleOpenChat}
            />

            {/* ชั้นที่ 4: แจกฟรี */}
            <ShelfRowSection
              title="ชั้นวางแจกฟรี"
              books={freeShelf}
              onSelect={(b) => setSelectedBookModal(b)}
              onChat={handleOpenChat}
            />
          </div>
        )}
      </main>

      {/* ══════════════════════════════════════════════════════════════════════
          3. BOOK DETAIL MODAL (เมื่อคลิกที่เล่มหนังสือ)
      ══════════════════════════════════════════════════════════════════════ */}
      {selectedBookModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={() => setSelectedBookModal(null)}
        >
          <div
            className="bg-[#FFFDF9] rounded-3xl max-w-xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-[#D5B892] animate-scaleUp"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col sm:flex-row">
              {/* Cover Thumbnail */}
              <div className="w-full sm:w-5/12 bg-stone-900 p-4 sm:p-6 flex items-center justify-center relative">
                <img
                  src={selectedBookModal.imageUrl}
                  alt={selectedBookModal.title}
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (!img.dataset.fallbackApplied) {
                      img.dataset.fallbackApplied = 'true';
                      img.src = generateCoverSvgUri(selectedBookModal.courseCode || 'DIT205');
                    }
                  }}
                  className="w-28 sm:w-40 aspect-[3/4] object-cover rounded shadow-2xl"
                />
              </div>

              {/* Info Details */}
              <div className="w-full sm:w-7/12 p-4 sm:p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-[#E58A2B]/20 text-[#C97217]">
                      {selectedBookModal.courseCode}
                    </span>
                    <button
                      onClick={() => setSelectedBookModal(null)}
                      className="p-1 rounded-full text-stone-400 hover:text-stone-700"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <h3 className="text-base font-black text-[#24140E] leading-snug">
                    {selectedBookModal.title}
                  </h3>
                  <p className="text-xs text-stone-500 mt-1">ผู้แต่ง: {selectedBookModal.author}</p>
                  <p className="text-[11px] text-stone-400">คณะ: {selectedBookModal.faculty}</p>

                  {/* Status & Condition Badges */}
                  <div className="flex items-center gap-2 mt-3 flex-wrap">
                    {selectedBookModal.type === 'free' ? (
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-500 text-white">
                        แจกฟรี (Free)
                      </span>
                    ) : selectedBookModal.type === 'swap' ? (
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-600 text-white">
                        แลกเปลี่ยน (Swap)
                      </span>
                    ) : (
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#E58A2B] text-white">
                        ขาย ฿{selectedBookModal.price}
                      </span>
                    )}

                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
                      สภาพ {selectedBookModal.conditionPercent}%
                    </span>
                  </div>

                  <p className="text-xs text-stone-600 mt-3 leading-relaxed bg-stone-50 p-3 rounded-xl border border-stone-200">
                    {selectedBookModal.description}
                  </p>

                  {/* ผู้โพสต์หนังสือ / เจ้าของประกาศ (Supabase profiles) */}
                  <div className="mt-3 p-2.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={selectedBookModal.seller?.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(selectedBookModal.sellerId || 'RSU')}`}
                        alt="Owner"
                        className="w-9 h-9 rounded-full bg-white ring-2 ring-amber-300 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#24140E] truncate flex items-center gap-1.5">
                          <span>{selectedBookModal.seller?.name || selectedBookModal.author}</span>
                          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 font-bold border border-emerald-300">
                            {selectedBookModal.seller?.role === 'admin' ? 'ผู้ดูแลระบบ (Admin)' : 'นักศึกษา ม.รังสิต'}
                          </span>
                        </div>
                        <div className="text-[10px] text-stone-500 truncate mt-0.5">
                          {selectedBookModal.seller?.email || 'สมาชิก มหาวิทยาลัยรังสิต'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* จุดนัดรับ */}
                  <div className="mt-3 text-xs text-stone-500">
                    <span className="font-bold flex items-center gap-1 text-[#24140E]">
                      <MapPin className="w-3.5 h-3.5 text-[#E58A2B]" />
                      จุดนัดรับภายใน ม.รังสิต:
                    </span>
                    <p className="text-stone-600 mt-0.5">
                      {selectedBookModal.meetingPoints.join(', ')}
                    </p>
                  </div>
                </div>

                {/* Action CTA */}
                <div className="pt-4 mt-4 border-t border-stone-200 space-y-2">
                  <button
                    onClick={() => handleOpenChat(selectedBookModal)}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-[#E58A2B] to-[#C97217] hover:from-[#d67b1f] hover:to-[#b66512] text-white text-sm font-bold shadow-lg shadow-[#E58A2B]/30 flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>ทักแชทนัดรับทันที</span>
                  </button>

                  {currentUser &&
                    (currentUser.role === 'admin' ||
                      currentUser.id === selectedBookModal.sellerId ||
                      currentUser.id === selectedBookModal.user_id ||
                      selectedBookModal.sellerId === 'user-me' ||
                      (selectedBookModal.seller && (selectedBookModal.seller.id === currentUser.id || selectedBookModal.seller.email === currentUser.email))) && (
                      <div className="space-y-1.5 pt-1">
                        <button
                          onClick={async () => {
                            if (
                              confirm(
                                `คุณต้องการยืนยันว่าการส่งมอบ/แลกเปลี่ยนหนังสือ "${selectedBookModal.title}" สำเร็จเรียบร้อยแล้วใช่หรือไม่?\n\n(สถานะจะเปลี่ยนเป็น 'ส่งมอบแล้ว / แลกเปลี่ยนสำเร็จ' และนำออกจากชั้นวางหน้าหลักทันที)`
                              )
                            ) {
                              await updateBookStatus(selectedBookModal.id, 'swapped');
                              setBooks((prev) =>
                                prev.map((b) =>
                                  b.id === selectedBookModal.id ? { ...b, status: 'swapped' } : b
                                )
                              );
                              setSelectedBookModal(null);
                              alert('🎉 บันทึกสถานะส่งมอบสำเร็จเรียบร้อยแล้ว หนังสือถูกนำออกจากชั้นวางหน้าหลักแล้ว');
                            }
                          }}
                          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-white font-bold text-xs shadow-md flex items-center justify-center gap-1.5 transition-all"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>ยืนยันการส่งมอบ / แลกเปลี่ยนสำเร็จ</span>
                        </button>

                        <div className="grid grid-cols-2 gap-2">
                          <button
                            onClick={() => handleOpenEditOwnedBook(selectedBookModal)}
                            className="py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>แก้ไขโพสต์</span>
                          </button>
                          <button
                            onClick={() => handleDeleteOwnedBook(selectedBookModal.id)}
                            className="py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>ลบโพสต์</span>
                          </button>
                        </div>
                      </div>
                    )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          5. MODAL ลงประกาศหนังสือใหม่ (+ ลงประกาศ)
      ══════════════════════════════════════════════════════════════════════ */}
      {isListingModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={() => setIsListingModalOpen(false)}
        >
          <div
            className="bg-[#FFFDF9] rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-[#D5B892] max-h-[90vh] overflow-y-auto animate-scaleUp"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#E58A2B] text-white flex items-center justify-center shadow">
                  <Plus className="w-4 h-4" />
                </div>
                <h3 className="text-lg font-black text-[#24140E]">ลงประกาศหนังสือเล่มใหม่</h3>
              </div>
              <button
                onClick={() => setIsListingModalOpen(false)}
                className="p-1.5 rounded-full text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateListing} className="space-y-4 text-xs">
              {listingError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                  {listingError}
                </div>
              )}

              {/* อัปโหลดรูปปกหนังสือ */}
              <div>
                <label className="block font-bold text-[#24140E] mb-1">
                  รูปปกหนังสือ
                </label>
                <div className="flex items-center gap-3">
                  {coverPreview ? (
                    <img
                      src={coverPreview}
                      alt="Cover preview"
                      className="w-16 h-22 object-cover rounded-lg border border-stone-300 shadow-sm shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-22 rounded-lg border border-dashed border-stone-300 bg-stone-50 flex items-center justify-center text-stone-400 shrink-0">
                      <BookOpen className="w-5 h-5" />
                    </div>
                  )}
                  <label className="flex-1 cursor-pointer flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-dashed border-[#D5B892] bg-amber-50/40 hover:bg-amber-50 text-[#24140E] font-semibold transition-colors">
                    <Upload className="w-4 h-4 text-[#E58A2B] shrink-0" />
                    <span className="truncate">
                      {selectedCoverFile ? selectedCoverFile.name : 'เลือกรูปหรือถ่ายภาพปกหนังสือ'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCoverFileChange}
                      className="hidden"
                    />
                  </label>
                </div>
                <p className="text-[10px] text-stone-500 mt-1">
                  รองรับกล้องถ่ายรูปและแกลเลอรีบนมือถือ (.jpg, .png) ขนาดไม่เกิน 5 MB · ย่อขนาดและอัปโหลดขึ้น Supabase Storage อัตโนมัติ
                </p>
              </div>

              {/* ชื่อหนังสือ */}
              <div>
                <label className="block font-bold text-[#24140E] mb-1">
                  ชื่อหนังสือ / ชื่อวิชา <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="เช่น Database Systems, Calculus 1 (RSU101)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-[#E58A2B]/40 focus:border-[#E58A2B]"
                  required
                />
              </div>

              {/* ผู้แต่ง & รหัสวิชา */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#24140E] mb-1">
                    ผู้แต่ง / คณาจารย์ <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={newAuthor}
                    onChange={(e) => setNewAuthor(e.target.value)}
                    placeholder="เช่น ดร. นิธิชา"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-[#E58A2B]/40 focus:border-[#E58A2B]"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#24140E] mb-1">
                    รหัสวิชา (เช่น DIT205)
                  </label>
                  <input
                    type="text"
                    value={newCourseCode}
                    onChange={(e) => setNewCourseCode(e.target.value)}
                    placeholder="RSU101, ENG101..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-xs uppercase focus:outline-none focus:ring-2 focus:ring-[#E58A2B]/40 focus:border-[#E58A2B]"
                  />
                </div>
              </div>

              {/* หมวดหมู่ & ประเภทดีล */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#24140E] mb-1">หมวดหมู่หนังสือ</label>
                  <select
                    value={newCategory}
                    onChange={(e: any) => setNewCategory(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-stone-300 bg-white text-xs focus:outline-none focus:border-[#E58A2B]"
                  >
                    <option value="หนังสือเรียน ม.รังสิต">หนังสือเรียน ม.รังสิต</option>
                    <option value="ตำราเรียนวิชาการ">ตำราเรียนวิชาการ ม.รังสิต</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-[#24140E] mb-1">ประเภทการทำรายการ</label>
                  <select
                    value={newType}
                    onChange={(e: any) => setNewType(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-stone-300 bg-white text-xs focus:outline-none focus:border-[#E58A2B]"
                  >
                    <option value="sale">ขาย (Buy/Sell)</option>
                    <option value="swap">แลกเปลี่ยน (Swap)</option>
                    <option value="free">แจกฟรี (Free)</option>
                  </select>
                </div>
              </div>

              {/* ราคา & สภาพหนังสือ (%) */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#24140E] mb-1">
                    ราคาขาย (บาท) {newType !== 'sale' && '(แจกฟรี/แลกไม่ต้องใส่)'}
                  </label>
                  <input
                    type="number"
                    disabled={newType !== 'sale'}
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-xs disabled:bg-stone-100 focus:outline-none focus:border-[#E58A2B]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#24140E] mb-1">
                    สภาพหนังสือ (%) เช่น 95%
                  </label>
                  <input
                    type="number"
                    min="50"
                    max="100"
                    value={newConditionPercent}
                    onChange={(e) => setNewConditionPercent(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-xs focus:outline-none focus:border-[#E58A2B]"
                  />
                </div>
              </div>

              {/* จุดนัดรับใน ม.รังสิต */}
              <div>
                <label className="block font-bold text-[#24140E] mb-1">
                  จุดนัดรับส่งมอบหนังสือ (RSU) <span className="text-red-500">*</span>
                </label>
                <select
                  value={newMeetingSpot}
                  onChange={(e) => setNewMeetingSpot(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-stone-300 bg-white text-xs focus:outline-none focus:border-[#E58A2B]"
                >
                  {RSU_MEETING_SPOTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              {/* รายละเอียดเพิ่มเติม */}
              <div>
                <label className="block font-bold text-[#24140E] mb-1">รายละเอียดเพิ่มเติม</label>
                <textarea
                  rows={2}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="เช่น มีไฮไลต์ 2 บท, สภาพดีมาก พร้อมส่งต่อ..."
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-300 bg-white text-xs focus:outline-none focus:border-[#E58A2B]"
                />
              </div>

              <button
                type="submit"
                disabled={submittingListing}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#E58A2B] to-[#C97217] hover:from-[#d67b1f] hover:to-[#b66512] text-white text-xs font-bold shadow-lg shadow-[#E58A2B]/30 transition-all mt-2 disabled:opacity-50"
              >
                {submittingListing ? 'กำลังอัปโหลดและบันทึกข้อมูล...' : 'ยืนยันลงประกาศขึ้นชั้นหนังสือ'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          5.5 MODAL แก้ไขโพสต์หนังสือ (สำหรับเจ้าของโพสต์ และ Admin)
      ══════════════════════════════════════════════════════════════════════ */}
      {editingBookModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={() => setEditingBookModal(null)}
        >
          <div
            className="bg-[#FFFDF9] rounded-3xl max-w-md w-full p-6 shadow-2xl border border-[#D5B892]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-[#E58A2B]" />
                <h3 className="text-base font-black text-[#24140E]">แก้ไขประกาศหนังสือ</h3>
              </div>
              <button
                onClick={() => setEditingBookModal(null)}
                className="p-1 rounded-full text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditOwnedBook} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-[#24140E] mb-1">ชื่อหนังสือ</label>
                <input
                  type="text"
                  value={editBookTitle}
                  onChange={(e) => setEditBookTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white focus:outline-none focus:border-[#E58A2B]"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-[#24140E] mb-1">ผู้แต่ง</label>
                <input
                  type="text"
                  value={editBookAuthor}
                  onChange={(e) => setEditBookAuthor(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white focus:outline-none focus:border-[#E58A2B]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#24140E] mb-1">ประเภท</label>
                  <select
                    value={editBookType}
                    onChange={(e: any) => setEditBookType(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-stone-300 bg-white focus:outline-none focus:border-[#E58A2B]"
                  >
                    <option value="sale">ขาย (Buy/Sell)</option>
                    <option value="swap">แลกเปลี่ยน (Swap)</option>
                    <option value="free">แจกฟรี (Free)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-[#24140E] mb-1">ราคา (บาท)</label>
                  <input
                    type="number"
                    disabled={editBookType !== 'sale'}
                    value={editBookPrice}
                    onChange={(e) => setEditBookPrice(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-stone-300 bg-white disabled:bg-stone-100 focus:outline-none focus:border-[#E58A2B]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingBookModal(null)}
                  className="px-4 py-2 rounded-xl bg-stone-200 hover:bg-stone-300 text-stone-700 font-bold"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={savingBookEdit}
                  className="px-4 py-2 rounded-xl bg-[#E58A2B] hover:bg-[#C97217] text-white font-bold flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{savingBookEdit ? 'กำลังบันทึก...' : 'บันทึกการแก้ไข'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          6. CHAT & MEET-UP MODAL (แชทนัดรับพร้อมปักหมุดจุดรับใน ม.รังสิต)
      ══════════════════════════════════════════════════════════════════════ */}
      {isChatModalOpen && chatTargetBook && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={() => setIsChatModalOpen(false)}
        >
          <div
            className="bg-[#FFFDF9] rounded-3xl max-w-xl w-full h-[620px] flex flex-col shadow-2xl border border-[#D5B892] overflow-hidden animate-scaleUp"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Chat Header */}
            <div className="p-4 bg-[#24140E] text-white flex items-center justify-between border-b border-[#3D2517]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-stone-800 overflow-hidden shrink-0">
                  <img
                    src={chatTargetBook.imageUrl}
                    alt={chatTargetBook.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h4 className="text-xs font-black text-white line-clamp-1 max-w-[240px]">
                    {chatTargetBook.title}
                  </h4>
                  <span className="text-[10px] text-amber-300 font-semibold">
                    {chatTargetBook.type === 'free'
                      ? 'แจกฟรี'
                      : chatTargetBook.type === 'swap'
                        ? 'แลกเปลี่ยน'
                        : `ราคา ฿${chatTargetBook.price}`}
                    {' · '}
                    {chatTargetBook.courseCode}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setIsChatModalOpen(false)}
                className="p-1 rounded-full text-stone-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Meet-up Spot Action Bar (ฟีเจอร์ปักหมุดจุดนัดรับ RSU) */}
            <div className="bg-[#FAF5E8] border-b border-[#E3D1B5] p-3 text-xs flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#24140E] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#E58A2B]" />
                  ปักหมุดจุดนัดรับภายใน ม.รังสิต:
                </span>
                {(() => {
                  const targetOwnerId =
                    chatTargetBook?.user_id || chatTargetBook?.sellerId || chatTargetBook?.seller?.id || '';
                  const isChatBookOwner = Boolean(
                    currentUser?.id && targetOwnerId && String(targetOwnerId) === String(currentUser.id)
                  );
                  const isDone =
                    isDealCompleted ||
                    chatTargetBook?.status === 'completed' ||
                    chatTargetBook?.status === 'swapped';

                  if (isDone) {
                    return (
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px] flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" /> ส่งมอบสำเร็จแล้ว
                      </span>
                    );
                  }
                  if (isChatBookOwner) {
                    return (
                      <button
                        onClick={handleConfirmDelivery}
                        className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] shadow transition-all flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        <span>ยืนยันการส่งมอบสำเร็จ</span>
                      </button>
                    );
                  }
                  return (
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px] flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" /> พร้อมส่งต่อ
                    </span>
                  );
                })()}
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <select
                  value={selectedSpotForMeet}
                  onChange={(e) => setSelectedSpotForMeet(e.target.value)}
                  className="py-1 px-2.5 rounded-lg border border-[#D5B892] bg-white text-[11px] text-[#24140E] focus:outline-none"
                >
                  {RSU_MEETING_SPOTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>

                <input
                  type="text"
                  value={meetTime}
                  onChange={(e) => setMeetTime(e.target.value)}
                  placeholder="เช่น 15:00 น."
                  className="w-24 py-1 px-2 rounded-lg border border-[#D5B892] bg-white text-[11px] text-[#24140E]"
                />

                <button
                  onClick={handleSendMeetupProposal}
                  className="px-3 py-1 rounded-lg bg-[#E58A2B] hover:bg-[#C97217] text-white font-bold text-[11px] shadow transition-colors shrink-0"
                >
                  ส่งการนัดรับเข้าแชท 📍
                </button>
              </div>
            </div>

            {/* Chat Message History */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#FDFBF7]">
              {chatMessages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center text-stone-400 py-12">
                  <MessageCircle className="w-10 h-10 mb-2 opacity-30 text-[#E58A2B]" />
                  <p className="text-xs font-bold text-stone-500">ยังไม่มีข้อความสนทนา</p>
                  <p className="text-[11px] text-stone-400 mt-0.5">
                    พิมพ์ข้อความทักทาย หรือเลือกจุดนัดรับด้านบนเพื่อเริ่มนัดหมายได้เลย
                  </p>
                </div>
              ) : (
                chatMessages.map((msg) => {
                  const isMe = msg.senderId === (currentUser?.id || 'user-me');
                  if (msg.isSystem) {
                    return (
                      <div
                        key={msg.id}
                        className="p-2.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-center text-xs font-bold"
                      >
                        {msg.text}
                      </div>
                    );
                  }

                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-2xl p-3 text-xs leading-relaxed shadow-xs ${isMe
                          ? 'bg-[#E58A2B] text-white rounded-tr-none'
                          : 'bg-white text-stone-800 border border-stone-200 rounded-tl-none'
                          }`}
                      >
                        <p>{msg.text}</p>
                        {msg.meetupProposal && (
                          <div className="mt-2 pt-2 border-t border-white/20 text-[10px]">
                            <p className="font-bold flex items-center gap-1">
                              <Clock className="w-3 h-3" /> นัดหมาย: {msg.meetupProposal.date} เวลา {msg.meetupProposal.time}
                            </p>
                          </div>
                        )}
                      </div>
                      <span className="text-[9px] text-stone-400 mt-0.5 px-1">{msg.timestamp}</span>
                    </div>
                  );
                })
              )}
            </div>

            {/* Chat Input Bar */}
            <div className="p-3 bg-white border-t border-stone-200 flex items-center gap-2">
              <input
                type="text"
                value={chatInputText}
                onChange={(e) => setChatInputText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="พิมพ์ข้อความคุยกับเจ้าของหนังสือ..."
                className="flex-1 px-4 py-2.5 rounded-full border border-stone-300 text-xs text-[#24140E] focus:outline-none focus:border-[#E58A2B]"
              />
              <button
                onClick={handleSendMessage}
                className="p-2.5 rounded-full bg-[#E58A2B] hover:bg-[#C97217] text-white shadow transition-transform active:scale-95"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          7. FOOTER (ส่วนท้ายเว็บ - DARK WOOD TEXTURE เข้ากับ HEADER)
      ══════════════════════════════════════════════════════════════════════ */}
      <footer className="bg-dark-wood text-white border-t border-[#3D2517] mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">

            {/* Column 1: Platform Brand */}
            <div className="space-y-3 md:col-span-1">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#E58A2B] flex items-center justify-center shadow">
                  <BookOpen className="w-4 h-4 text-white" />
                </div>
                <span className="text-xl font-black tracking-tight text-white">
                  Book<span className="text-[#E58A2B]">Loop</span>
                </span>
              </div>
              <p className="text-xs text-stone-400 leading-relaxed">
                ระบบเว็บแอปพลิเคชันตลาดย่อยกลาง ส่งต่อ แลกเปลี่ยน ซื้อขาย และแจกฟรีหนังสือเรียนสำหรับนักศึกษามหาวิทยาลัยรังสิตโดยเฉพาะ
              </p>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] text-amber-200">
                <ShieldCheck className="w-3.5 h-3.5 text-[#E58A2B]" />
                เฉพาะโดเมน @rsu.ac.th
              </div>
            </div>

            {/* Column 2: Categories */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#E58A2B] mb-3">
                ประเภทการทำรายการ
              </h4>
              <ul className="space-y-2 text-xs text-stone-400">
                <li><button onClick={() => setActiveCategoryTab('all')} className="hover:text-white transition-colors">หนังสือทั้งหมด</button></li>
                <li><button onClick={() => setActiveCategoryTab('swap')} className="hover:text-white transition-colors">แลกเปลี่ยน (Swap)</button></li>
                <li><button onClick={() => setActiveCategoryTab('sale')} className="hover:text-white transition-colors">ซื้อขาย (Buy/Sell)</button></li>
                <li><button onClick={() => setActiveCategoryTab('free')} className="hover:text-white transition-colors">หนังสือแจกฟรี (Free)</button></li>
              </ul>
            </div>

            {/* Column 3: Campus Safety & Guidelines */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#E58A2B] mb-3">
                กฎความปลอดภัย & นัดรับ
              </h4>
              <ul className="space-y-2 text-xs text-stone-400">
                <li>นัดรับเฉพาะจุดนัดหมายทางการใน ม.รังสิต</li>
                <li>ตรวจสอบสภาพหนังสือจริงก่อนกดยืนยัน</li>
                <li>ห้ามซื้อขายเอกสารข้อสอบที่ละเมิดกฎการสอบ</li>
                <li>ใช้อีเมลมหาวิทยาลัยเพื่อความโปร่งใส</li>
              </ul>
            </div>

            {/* Column 4: Contact & Faculty */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#E58A2B] mb-3">
                ช่องทางติดต่อ
              </h4>
              <p className="text-xs text-stone-400 leading-relaxed">
                วิทยาลัยนวัตกรรมดิจิทัลเทคโนโลยี (DIT) <br />
                มหาวิทยาลัยรังสิต (RSU) <br />
                52/347 พหลโยธิน 87 ตำบลหลักหก อำเภอเมือง ปทุมธานี 12000
              </p>
              <p className="text-[11px] text-stone-500 mt-2">
                โครงงานระบบแลกเปลี่ยนหนังสือ BookLoop © 2026
              </p>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-[#351E13] flex flex-col sm:flex-row items-center justify-between text-[11px] text-stone-500 gap-2">
            <div>สงวนลิขสิทธิ์ © 2026 BookLoop มหาวิทยาลัยรังสิต (RSU)</div>
            <div className="flex gap-4">
              <span className="hover:text-stone-400 cursor-pointer">นโยบายความเป็นส่วนตัว</span>
              <span>·</span>
              <span className="hover:text-stone-400 cursor-pointer">ข้อกำหนดการใช้งาน</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ─── COMPONENT: Shelf Row Section (แถวชั้นหนังสือไม้จริง) ─────────────────────
function ShelfRowSection({
  title,
  books,
  onSelect,
  onChat,
}: {
  title: string;
  books: Book[];
  onSelect: (b: Book) => void;
  onChat: (b: Book) => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleScroll = (dir: 'left' | 'right') => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: dir === 'right' ? 320 : -320, behavior: 'smooth' });
    }
  };

  if (books.length === 0) return null;

  return (
    <section className="space-y-3">
      {/* Shelf Header as Wooden Plaque Sign (ป้ายไม้ประจำชั้น) */}
      <div className="flex items-center justify-between gap-2 px-2">
        <div className="wooden-sign-plaque">
          <span className="brass-rivet" />
          <h2 className="text-sm sm:text-base font-black wooden-carved-text">
            {title}
          </h2>
          <span className="brass-rivet" />
        </div>

        {/* Scroll Arrows */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => handleScroll('left')}
            className="w-7 h-7 rounded-full bg-white/80 hover:bg-white text-[#24140E] shadow-sm flex items-center justify-center transition-colors border border-[#D5B892]"
            title="เลื่อนไปทางซ้าย"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleScroll('right')}
            className="w-7 h-7 rounded-full bg-white/80 hover:bg-white text-[#24140E] shadow-sm flex items-center justify-center transition-colors border border-[#D5B892]"
            title="เลื่อนไปทางขวา"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Wooden Shelf Body with Books standing on plank */}
      <div className="relative pt-6 px-4 sm:px-6">
        <div
          ref={scrollRef}
          className="flex items-end gap-6 overflow-x-auto no-scrollbar pb-1 relative z-10"
        >
          {books.map((book) => (
            <ShelfBookItem
              key={book.id}
              book={book}
              onSelect={onSelect}
              onChat={onChat}
            />
          ))}
          <div className="shrink-0 w-6" />
        </div>

        {/* Realistic 3D Wooden Shelf Plank Underneath */}
        <div className="wooden-shelf-plank -mx-4 sm:-mx-6" />
      </div>
    </section>
  );
}

// ─── COMPONENT: Single Standing Book on Shelf ────────────────────────────────
function ShelfBookItem({
  book,
  onSelect,
  onChat,
}: {
  book: Book;
  onSelect: (b: Book) => void;
  onChat: (b: Book) => void;
}) {
  return (
    <div
      onClick={() => onSelect(book)}
      className="book-standing cursor-pointer shrink-0 w-32 sm:w-36 flex flex-col items-center group"
    >
      {/* Book Cover Container */}
      <div className="relative w-full aspect-[3/4] rounded-sm overflow-hidden book-shadow border-r border-black/20 bg-stone-900">
        <img
          src={book.imageUrl}
          alt={book.title}
          onError={(e) => {
            const img = e.currentTarget;
            if (!img.dataset.fallbackApplied) {
              img.dataset.fallbackApplied = 'true';
              img.src = generateCoverSvgUri(book.courseCode || 'DIT205');
            }
          }}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />

        {/* ป้ายแท็กมุมปกแสดงสถานะชัดเจน */}
        <div className="absolute top-1.5 left-1.5 z-10">
          {book.type === 'free' ? (
            <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-emerald-600 text-white shadow-md">
              แจกฟรี
            </span>
          ) : book.type === 'swap' ? (
            <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-blue-600 text-white shadow-md">
              แลกเปลี่ยน
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-[#E58A2B] text-white shadow-md">
              ขาย ฿{book.price}
            </span>
          )}
        </div>

        {/* Condition tag */}
        <div className="absolute bottom-1.5 right-1.5 z-10">
          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-black/70 backdrop-blur-xs text-amber-300">
            {book.conditionPercent}%
          </span>
        </div>
      </div>

      {/* Book Spine Shadow Bottom */}
      <div className="w-11/12 h-1 bg-black/30 rounded-full blur-xs mt-1" />
    </div>
  );
}
