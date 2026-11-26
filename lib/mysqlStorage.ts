import pool from './db';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

// ─── Types ───────────────────────────────────────────────────────────────────

export type UserRole = 'student' | 'general' | 'admin';
export type BookCondition = 'Like New' | 'Good' | 'Fair';
export type ListingType = 'sell' | 'swap' | 'free';

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  studentId?: string;
  faculty?: string;
  role: UserRole;
  campus: string;
  avatar?: string;
  isVerified: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  courseCode?: string;
  faculty?: string;
  price?: number;
  condition: BookCondition;
  listingType: ListingType;
  description?: string;
  coverColor: string;
  coverAccent: string;
  sellerId: string;
  campus: string;
  status: 'available' | 'reserved' | 'sold' | 'removed';
  isApproved: boolean;
  createdAt: string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function mapUser(row: Record<string, unknown>): User {
  return {
    id:           row.id as string,
    name:         row.name as string,
    email:        row.email as string,
    passwordHash: row.password_hash as string,
    studentId:    (row.student_id as string) || undefined,
    faculty:      (row.faculty as string) || undefined,
    role:         row.role as UserRole,
    campus:       row.campus as string,
    avatar:       (row.avatar as string) || undefined,
    isVerified:   Boolean(row.is_verified),
    isActive:     Boolean(row.is_active),
    createdAt:    row.created_at instanceof Date
                    ? row.created_at.toISOString()
                    : String(row.created_at),
  };
}

function mapBook(row: Record<string, unknown>): Book {
  return {
    id:          row.id as string,
    title:       row.title as string,
    author:      row.author as string,
    courseCode:  (row.course_code as string) || undefined,
    faculty:     (row.faculty as string) || undefined,
    price:       row.price != null ? Number(row.price) : undefined,
    condition:   row.condition as BookCondition,
    listingType: row.listing_type as ListingType,
    description: (row.description as string) || undefined,
    coverColor:  (row.cover_color as string) || '#2FB57F',
    coverAccent: (row.cover_accent as string) || '#0B1220',
    sellerId:    row.seller_id as string,
    campus:      row.campus as string,
    status:      row.status as Book['status'],
    isApproved:  Boolean(row.is_approved),
    createdAt:   row.created_at instanceof Date
                   ? row.created_at.toISOString()
                   : String(row.created_at),
  };
}

// ─── Users ───────────────────────────────────────────────────────────────────

export async function getUsers(): Promise<User[]> {
  const [rows] = await pool.query('SELECT * FROM users ORDER BY created_at DESC');
  return (rows as Record<string, unknown>[]).map(mapUser);
}

export async function getUserById(id: string): Promise<User | null> {
  const [rows] = await pool.query('SELECT * FROM users WHERE id = ? LIMIT 1', [id]);
  const list = rows as Record<string, unknown>[];
  return list.length > 0 ? mapUser(list[0]) : null;
}

export async function getUserByEmail(email: string): Promise<User | null> {
  const [rows] = await pool.query(
    'SELECT * FROM users WHERE email = ? LIMIT 1',
    [email.toLowerCase()]
  );
  const list = rows as Record<string, unknown>[];
  return list.length > 0 ? mapUser(list[0]) : null;
}

export interface CreateUserInput {
  name: string;
  email: string;
  password: string;
  studentId?: string;
  faculty?: string;
  role: UserRole;
  campus?: string;
}

export async function createUser(input: CreateUserInput): Promise<User> {
  const id = uuidv4();
  const passwordHash = await bcrypt.hash(input.password, 10);
  const campus = input.campus || 'Rangsit University';

  await pool.query(
    `INSERT INTO users (id, name, email, password_hash, student_id, faculty, role, campus, is_verified)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      input.name,
      input.email.toLowerCase(),
      passwordHash,
      input.studentId || null,
      input.faculty   || null,
      input.role,
      campus,
      input.role === 'student' ? 0 : 1,   // students start unverified
    ]
  );

  const user = await getUserById(id);
  if (!user) throw new Error('Failed to create user');
  return user;
}

export async function verifyPassword(user: User, password: string): Promise<boolean> {
  return bcrypt.compare(password, user.passwordHash);
}

export async function updateUserStatus(
  userId: string,
  isActive: boolean
): Promise<void> {
  await pool.query('UPDATE users SET is_active = ? WHERE id = ?', [isActive, userId]);
}

export async function verifyUser(userId: string): Promise<void> {
  await pool.query('UPDATE users SET is_verified = TRUE WHERE id = ?', [userId]);
}

// ─── Books ───────────────────────────────────────────────────────────────────

export async function getBooks(): Promise<Book[]> {
  const [rows] = await pool.query(
    "SELECT * FROM books WHERE status != 'removed' ORDER BY created_at DESC"
  );
  return (rows as Record<string, unknown>[]).map(mapBook);
}

export async function getBookById(id: string): Promise<Book | null> {
  const [rows] = await pool.query('SELECT * FROM books WHERE id = ? LIMIT 1', [id]);
  const list = rows as Record<string, unknown>[];
  return list.length > 0 ? mapBook(list[0]) : null;
}

export async function getBooksBySeller(sellerId: string): Promise<Book[]> {
  const [rows] = await pool.query(
    "SELECT * FROM books WHERE seller_id = ? AND status != 'removed' ORDER BY created_at DESC",
    [sellerId]
  );
  return (rows as Record<string, unknown>[]).map(mapBook);
}

export interface CreateBookInput {
  title: string;
  author: string;
  courseCode?: string;
  faculty?: string;
  price?: number;
  condition: BookCondition;
  listingType: ListingType;
  description?: string;
  coverColor?: string;
  coverAccent?: string;
  sellerId: string;
  campus?: string;
}

export async function createBook(input: CreateBookInput): Promise<Book> {
  const id = uuidv4();
  const campus = input.campus || 'Rangsit University';

  await pool.query(
    `INSERT INTO books
      (id, title, author, course_code, faculty, price, \`condition\`, listing_type,
       description, cover_color, cover_accent, seller_id, campus)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      input.title,
      input.author,
      input.courseCode  || null,
      input.faculty     || null,
      input.price       ?? null,
      input.condition,
      input.listingType,
      input.description || null,
      input.coverColor  || '#2FB57F',
      input.coverAccent || '#0B1220',
      input.sellerId,
      campus,
    ]
  );

  const book = await getBookById(id);
  if (!book) throw new Error('Failed to create book');
  return book;
}

export async function updateBookStatus(
  bookId: string,
  status: Book['status']
): Promise<void> {
  await pool.query('UPDATE books SET status = ? WHERE id = ?', [status, bookId]);
}

export async function deleteBook(bookId: string): Promise<void> {
  await pool.query("UPDATE books SET status = 'removed' WHERE id = ?", [bookId]);
}

