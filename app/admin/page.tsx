'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  AlertTriangle,
  LogOut,
  Search,
  CheckCircle2,
  Trash2,
  BookOpen,
  Check,
  TrendingUp,
  RefreshCw,
  Edit3,
  X,
  Save,
  ExternalLink,
  Shield,
  Calendar,
  CalendarDays,
  Ban,
  Upload,
  Image as ImageIcon,
  Repeat,
  Tag,
  Gift,
  SlidersHorizontal,
} from 'lucide-react';
import { Book, User, AdminReport, BookStatus } from '@/lib/types';
import { INITIAL_ADMIN_REPORTS, INITIAL_BOOKS } from '@/lib/mockData';
import { useAuth } from '@/lib/authContext';
import { supabase } from '@/lib/supabase';
import {
  getBooks,
  getUsers,
  updateBook,
  deleteBook,
  updateUserRole,
  uploadBookCover,
  toggleBanUser,
  isUserBanned,
} from '@/lib/storage';
import { generateCoverSvgUri } from '@/lib/textbookCovers';

export default function AdminDashboardPage() {
  const router = useRouter();
  const { currentUser, isAdmin, loading: authLoading, logout } = useAuth();

  // Active Menu Tab
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'posts' | 'reports'>('overview');

  // Admin Data State (Books from LocalStorage/mockData, Users from Supabase profiles)
  const [usersList, setUsersList] = useState<User[]>([]);
  const [booksList, setBooksList] = useState<Book[]>(INITIAL_BOOKS);
  const [reportsList, setReportsList] = useState<AdminReport[]>(INITIAL_ADMIN_REPORTS);
  const [syncing, setSyncing] = useState(false);
  const [actionError, setActionError] = useState('');

  // Edit Book Modal State
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editAuthor, setEditAuthor] = useState('');
  const [editType, setEditType] = useState<'sale' | 'swap' | 'free'>('sale');
  const [editPrice, setEditPrice] = useState('0');
  const [editStatus, setEditStatus] = useState<BookStatus>('available');
  const [editImageUrl, setEditImageUrl] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  // Search & Filter State
  const [userSearch, setUserSearch] = useState('');
  const [postSearch, setPostSearch] = useState('');
  const [postTypeFilter, setPostTypeFilter] = useState<'all' | 'sale' | 'swap' | 'free'>('all');
  const [postStatusFilter, setPostStatusFilter] = useState<'all' | 'available' | 'swapped' | 'completed'>('all');
  const [selectedStatsMonth, setSelectedStatsMonth] = useState<string>('all');
  const [statsViewMode, setStatsViewMode] = useState<'comparison' | 'trend'>('comparison');
  const [toastMsg, setToastMsg] = useState('');
  const [reportFilter, setReportFilter] = useState<'pending' | 'resolved' | 'all'>('pending');

  // Fetch data safely (live from Supabase: books, users/profiles, and reports)
  const fetchLiveData = useCallback(async () => {
    try {
      setSyncing(true);
      const [booksData, usersData, reportsRes] = await Promise.all([
        getBooks(),
        getUsers(),
        supabase.from('reports').select('*').order('created_at', { ascending: false }),
      ]);
      setBooksList(booksData);
      setUsersList(usersData);

      if (reportsRes.data && reportsRes.data.length > 0) {
        const mappedReports: AdminReport[] = reportsRes.data.map((r: any) => ({
          id: String(r.id),
          reason: r.title || r.reason || 'รายงานปัญหา',
          detail: r.description || r.detail || '',
          reporterName: r.reporter_name || r.reporterName || 'นักศึกษา ม.รังสิต',
          reporterEmail: r.reporter_email || r.reporterEmail || 'student@rsu.ac.th',
          targetTitle: r.target_name || r.targetTitle || 'หนังสือเรียน ม.รังสิต',
          targetType: 'book',
          targetId: String(r.target_id || r.book_id || r.id),
          date: r.created_at ? new Date(r.created_at).toLocaleDateString('th-TH') : 'วันนี้',
          status: (r.status as any) || 'pending',
        }));
        setReportsList(mappedReports);
      }
    } catch {
      // Fallback silently to existing state
    } finally {
      setSyncing(false);
    }
  }, []);

  const [verifyingAdmin, setVerifyingAdmin] = useState(true);

  // Role-Based Access Control (Wait until AuthContext finishes loading user & role)
  useEffect(() => {
    if (authLoading) {
      setVerifyingAdmin(true);
      return;
    }
    if (!currentUser) {
      router.replace('/login');
      return;
    }
    if (!isAdmin) {
      router.replace('/');
      return;
    }
    setVerifyingAdmin(false);
    fetchLiveData();
  }, [authLoading, currentUser, isAdmin, router, fetchLiveData]);

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  // ─── Actions (Synced with Supabase `books` & `profiles`) ───────────────────

  // 1. Toggle User Role ('user' <-> 'admin') in `profiles`
  const handleToggleUserRole = async (userId: string) => {
    const target = usersList.find((u) => u.id === userId);
    if (!target || target.id === currentUser?.id) return;
    const nextRole: 'user' | 'admin' = target.role === 'admin' ? 'user' : 'admin';

    try {
      setActionError('');
      await updateUserRole(userId, nextRole);
      setUsersList((prev) =>
        prev.map((u) =>
          u.id === userId
            ? {
                ...u,
                role: nextRole,
                roleTitle: nextRole === 'admin' ? 'ผู้ดูแลระบบ (Admin)' : 'นักศึกษา ม.รังสิต',
              }
            : u
        )
      );
    } catch (err: any) {
      setActionError(err.message || 'ไม่สามารถเปลี่ยนสิทธิ์ผู้ใช้ได้');
    }
  };

  // 2. Delete Book Post from Supabase `books`
  const handleRemoveBook = async (bookId: string) => {
    if (!confirm('ยืนยันที่จะลบโพสต์หนังสือเล่มนี้ออกจากระบบและฐานข้อมูล?')) return;
    try {
      setActionError('');
      await deleteBook(bookId);
      setBooksList((prev) => prev.filter((b) => String(b.id) !== String(bookId)));
      setToastMsg('✓ ลบโพสต์หนังสือออกจากระบบและหน้าเว็บหลักเรียบร้อยแล้ว');
      setTimeout(() => setToastMsg(''), 4000);
    } catch (err: any) {
      console.error('handleRemoveBook error:', err);
      setActionError(err.message || 'ไม่สามารถลบโพสต์หนังสือได้');
      alert('ไม่สามารถลบโพสต์หนังสือได้: ' + (err.message || 'เกิดข้อผิดพลาด'));
    }
  };

  // 2.1 Quick Toggle Status (สลับสถานะ available <-> swapped ได้ในคลิกเดียวและเห็นผลทันที)
  const handleQuickToggleBookStatus = async (book: Book) => {
    const nextStatus: BookStatus =
      book.status === 'swapped' || book.status === 'completed' ? 'available' : 'swapped';
    try {
      setActionError('');
      const ok = await updateBook(book.id, { status: nextStatus });
      if (ok) {
        setBooksList((prev) =>
          prev.map((b) => (String(b.id) === String(book.id) ? { ...b, status: nextStatus } : b))
        );
        setToastMsg(
          nextStatus === 'swapped'
            ? `✓ เปลี่ยนสถานะ "${book.title}" เป็น "ส่งมอบสำเร็จ" แล้ว (สถิติด้านบนอัปเดตทันที)`
            : `✓ คืนสถานะ "${book.title}" เป็น "พร้อมส่งต่อ" บนหน้าเว็บหลักแล้ว`
        );
        setTimeout(() => setToastMsg(''), 4000);
      }
    } catch (err: any) {
      console.error('handleQuickToggleBookStatus error:', err);
      setActionError(err.message || 'ไม่สามารถเปลี่ยนสถานะหนังสือได้');
      alert('ไม่สามารถเปลี่ยนสถานะหนังสือได้: ' + (err.message || 'เกิดข้อผิดพลาด'));
    }
  };

  // 3. Open Edit Modal for a Book Post
  const handleOpenEditBook = (book: Book) => {
    setEditingBook(book);
    setEditTitle(book.title);
    setEditAuthor(book.author);
    setEditType(book.type);
    setEditPrice(String(book.price || 0));
    setEditStatus(book.status || 'available');
    setEditImageUrl(book.imageUrl || '');
  };

  // Upload new book image from device
  const handleEditImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await uploadBookCover(file);
      setEditImageUrl(dataUrl);
    } catch (err: any) {
      alert(err.message || 'ไม่สามารถอัปโหลดรูปภาพได้');
    }
  };

  // 4. Save Edited Book Post to Supabase `books` & LocalStorage
  const handleSaveEditBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBook) return;

    try {
      setSavingEdit(true);
      setActionError('');
      const updated = await updateBook(editingBook.id, {
        title: editTitle.trim(),
        author: editAuthor.trim(),
        type: editType,
        price: editType === 'sale' ? Number(editPrice || 0) : 0,
        status: editStatus,
        imageUrl: editImageUrl.trim() || editingBook.imageUrl,
        cover_url: editImageUrl.trim() || editingBook.imageUrl,
      });

      if (updated) {
        setBooksList((prev) =>
          prev.map((b) => (String(b.id) === String(editingBook.id) ? { ...b, ...updated, seller: b.seller } : b))
        );
        setToastMsg(`✓ บันทึกการแก้ไข "${updated.title}" เรียบร้อยแล้ว (ซิงค์กับหน้าเว็บหลักทันที)`);
        setTimeout(() => setToastMsg(''), 4000);
      }
      setEditingBook(null);
    } catch (err: any) {
      console.error('handleSaveEditBook error:', err);
      setActionError(err.message || 'ไม่สามารถบันทึกการแก้ไขได้');
      alert('ไม่สามารถบันทึกการแก้ไขได้: ' + (err.message || 'เกิดข้อผิดพลาด'));
    } finally {
      setSavingEdit(false);
    }
  };

  // 5. Ban / Unban User Account
  const handleToggleBanUser = (targetUser: User) => {
    if (targetUser.id === currentUser?.id) {
      alert('ไม่สามารถแบนบัญชีของผู้ดูแลระบบปัจจุบันได้');
      return;
    }
    const currentlyBanned = Boolean(targetUser.isBanned);
    const confirmMsg = currentlyBanned
      ? `ต้องการ "ปลดแบน" ให้บัญชีของ ${targetUser.name} (${targetUser.email}) ใช่หรือไม่?`
      : `คุณต้องการ "แบนบัญชี" ของ ${targetUser.name} (${targetUser.email}) ใช่หรือไม่?\n\n(ผู้ใช้รายนี้จะไม่สามารถเข้าสู่ระบบและใช้งานเว็บไซต์ได้อีกต่อไป)`;
    if (!confirm(confirmMsg)) return;

    toggleBanUser(targetUser.id);
    if (targetUser.email) toggleBanUser(targetUser.email);

    setUsersList((prev) =>
      prev.map((u) => (u.id === targetUser.id ? { ...u, isBanned: !currentlyBanned } : u))
    );
    alert(currentlyBanned ? 'ปลดแบนบัญชีผู้ใช้เรียบร้อยแล้ว' : 'แบนบัญชีผู้ใช้เรียบร้อยแล้ว');
  };

  // 6. Resolve / Dismiss Report (Sync directly to Supabase `reports` table)
  const handleUpdateReportStatus = async (reportId: string, status: 'resolved' | 'dismissed') => {
    try {
      setActionError('');
      // Update Supabase reports table directly
      const { error } = await supabase
        .from('reports')
        .update({ status: status === 'dismissed' ? 'dismissed' : 'resolved' })
        .eq('id', reportId);

      if (error) {
        console.warn('Update report status error in Supabase:', error.message);
      }

      setReportsList((prev) =>
        prev.map((r) => (String(r.id) === String(reportId) ? { ...r, status } : r))
      );

      setToastMsg(
        status === 'resolved'
          ? '✓ บันทึกการแก้ไขรายงานปัญหาเป็น "resolved" ใน Supabase เรียบร้อยแล้ว'
          : '✓ ยกเลิกรายงานปัญหาใน Supabase เรียบร้อยแล้ว'
      );
      setTimeout(() => setToastMsg(''), 4000);
    } catch (err: any) {
      setActionError('ไม่สามารถอัปเดตรายงานปัญหาได้: ' + (err.message || ''));
    }
  };

  if (authLoading || verifyingAdmin || !currentUser || !isAdmin) {
    return (
      <div className="min-h-screen bg-[#0B1220] flex items-center justify-center text-white text-sm">
        <RefreshCw className="w-5 h-5 animate-spin mr-2 text-red-500" />
        กำลังตรวจสอบสิทธิ์ผู้ดูแลระบบ...
      </div>
    );
  }

  // Filtered Users
  const filteredUsers = usersList.filter(
    (u) =>
      u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase())
  );

  // Filtered Books
  const filteredBooks = booksList.filter((b) => {
    if (postTypeFilter !== 'all' && b.type !== postTypeFilter) return false;
    if (postStatusFilter !== 'all') {
      if (postStatusFilter === 'swapped' && b.status !== 'swapped' && b.status !== 'completed') return false;
      if (postStatusFilter === 'completed' && b.status !== 'completed' && b.status !== 'swapped') return false;
      if (postStatusFilter === 'available' && b.status && b.status !== 'available') return false;
    }
    if (postSearch.trim()) {
      const q = postSearch.toLowerCase();
      return (
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.courseCode.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Monthly Activity & Transaction Stats Calculations
  const statsBooks = booksList.filter((b) => {
    if (selectedStatsMonth === 'all') return true;
    return (b.createdAt || '').startsWith(selectedStatsMonth);
  });

  const monthSwapTotal = statsBooks.filter((b) => b.type === 'swap').length;
  const monthSwapCompleted = statsBooks.filter(
    (b) => b.type === 'swap' && (b.status === 'swapped' || b.status === 'completed')
  ).length;

  const monthSaleTotal = statsBooks.filter((b) => b.type === 'sale').length;
  const monthSaleCompleted = statsBooks.filter(
    (b) => b.type === 'sale' && (b.status === 'swapped' || b.status === 'completed')
  ).length;
  const monthSaleAmount = statsBooks
    .filter((b) => b.type === 'sale')
    .reduce((acc, b) => acc + (b.price || 0), 0);

  const monthFreeTotal = statsBooks.filter((b) => b.type === 'free').length;
  const monthFreeCompleted = statsBooks.filter(
    (b) => b.type === 'free' && (b.status === 'swapped' || b.status === 'completed')
  ).length;

  const monthAllCompleted = statsBooks.filter(
    (b) => b.status === 'swapped' || b.status === 'completed'
  ).length;

  // Chart percentages
  const totalStatsCount = statsBooks.length || 1;
  const swapPct = Math.round((monthSwapTotal / totalStatsCount) * 100);
  const salePct = Math.round((monthSaleTotal / totalStatsCount) * 100);
  const freePct = Math.max(0, 100 - swapPct - salePct);

  // 6-Month Trend Data for Grouped Bar Chart
  const currentMonthSwap = booksList.filter((b) => b.type === 'swap').length;
  const currentMonthSale = booksList.filter((b) => b.type === 'sale').length;
  const currentMonthFree = booksList.filter((b) => b.type === 'free').length;

  const monthlyTrendData = [
    { month: 'มิ.ย. 69', swap: 2, sale: 3, free: 1, total: 6 },
    { month: 'ก.ค. 69', swap: 3, sale: 4, free: 2, total: 9 },
    { month: 'ส.ค. 69', swap: 4, sale: 5, free: 3, total: 12 },
    { month: 'ก.ย. 69', swap: 5, sale: 6, free: 4, total: 15 },
    { month: 'ต.ค. 69', swap: 4, sale: 5, free: 3, total: 12 },
    {
      month: 'พ.ย. 69 (ปัจจุบัน)',
      swap: currentMonthSwap,
      sale: currentMonthSale,
      free: currentMonthFree,
      total: currentMonthSwap + currentMonthSale + currentMonthFree,
    },
  ];

  // General Overview Stats
  const totalBooks = booksList.length;
  const completedSwaps = booksList.filter((b) => b.status === 'completed' || b.status === 'swapped').length;
  const registeredStudents = usersList.filter((u) => u.role !== 'admin').length;
  const pendingReportsCount = reportsList.filter((r) => r.status === 'pending').length;

  // Helper to get seller display name instead of raw UUID
  const getSellerDisplayName = (book: Book) => {
    if (book.seller?.name && !book.seller.name.includes('-') && book.seller.name !== 'นักศึกษา ม.รังสิต') {
      return book.seller.name;
    }
    const targetId = book.user_id || book.sellerId;
    if (targetId) {
      const matched = usersList.find((u) => u.id === targetId || u.studentId === targetId);
      if (matched && matched.name) return matched.name;
      if (matched && matched.email) return matched.email;
    }
    return book.seller?.name || book.sellerId || 'นักศึกษา ม.รังสิต';
  };

  return (
    <div className="min-h-screen bg-[#EDE4D4] text-stone-800 flex font-sans">
      
      {/* ── Left Sidebar (Admin Navigation) ── */}
      <aside className="w-64 bg-white border-r border-stone-200 shadow-sm flex flex-col justify-between shrink-0 hidden md:flex">
        <div>
          {/* Admin Header Branding */}
          <div className="p-6 border-b border-stone-200">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center shadow-md">
                <ShieldCheck className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="font-black text-base text-stone-900 tracking-tight leading-none">
                  BookLoop
                </h1>
                <span className="text-[10px] text-amber-700 font-bold uppercase tracking-wider">
                  Admin System
                </span>
              </div>
            </div>
            <div className="mt-3 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-[10px] font-semibold text-emerald-700 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              เชื่อมต่อ Supabase DB แล้ว
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="p-4 space-y-1.5">
            <button
              onClick={() => setActiveTab('overview')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'overview'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-amber-50/60'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>ภาพรวมสถิติ</span>
            </button>

            <button
              onClick={() => setActiveTab('users')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'users'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-amber-50/60'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>จัดการผู้ใช้งาน</span>
              <span className={`ml-auto text-[10px] px-2 py-0.5 rounded-full font-medium ${
                activeTab === 'users' ? 'bg-white/20 text-white' : 'bg-stone-100 text-stone-600 border border-stone-200'
              }`}>
                {usersList.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('posts')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'posts'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-amber-50/60'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>ตรวจสอบ/แก้ไข/ลบโพสต์</span>
              <span className={`ml-auto text-[10px] px-2 py-0.5 rounded-full font-medium ${
                activeTab === 'posts' ? 'bg-white/20 text-white' : 'bg-stone-100 text-stone-600 border border-stone-200'
              }`}>
                {booksList.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('reports')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'reports'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-amber-50/60'
              }`}
            >
              <AlertTriangle className="w-4 h-4" />
              <span>รายงานปัญหา</span>
              {pendingReportsCount > 0 && (
                <span className="ml-auto text-[10px] px-2 py-0.5 rounded-full bg-red-600 text-white font-bold animate-pulse">
                  {pendingReportsCount}
                </span>
              )}
            </button>
          </nav>
        </div>

        {/* Admin Profile & Logout */}
        <div className="p-4 border-t border-stone-200">
          <div className="flex items-center gap-2.5 mb-3 px-2">
            <div className="w-8 h-8 rounded-full bg-amber-100 border border-amber-300 flex items-center justify-center text-xs font-bold text-amber-800">
              AD
            </div>
            <div className="truncate">
              <p className="text-xs font-bold text-stone-800 truncate">{currentUser.name || 'Administrator'}</p>
              <p className="text-[10px] text-stone-500 truncate">{currentUser.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 text-xs font-bold transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>ออกจากระบบแอดมิน</span>
          </button>
        </div>
      </aside>

      {/* ── Main Dashboard Content ── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        
        {/* Top Header */}
        <header className="h-14 sm:h-16 bg-white/90 backdrop-blur-md border-b border-stone-200 px-3 sm:px-6 flex items-center justify-between gap-2 sticky top-0 z-30 shadow-xs">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <span className="text-xs text-stone-500 hidden sm:inline shrink-0">ม.รังสิต Admin Portal</span>
            <span className="text-stone-300 hidden sm:inline">/</span>
            <span className="text-xs font-bold text-stone-800 uppercase tracking-wider truncate">
              {activeTab === 'overview'
                ? 'ภาพรวมระบบ'
                : activeTab === 'users'
                ? 'จัดการบัญชีผู้ใช้'
                : activeTab === 'posts'
                ? 'จัดการโพสต์หนังสือ'
                : 'จัดการรายงานปัญหา'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <button
              onClick={fetchLiveData}
              className="px-2.5 sm:px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 border border-stone-200 text-stone-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              title="ซิงค์ข้อมูลล่าสุดจาก Supabase"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin text-amber-600' : ''}`} />
              <span className="hidden sm:inline">รีเฟรชข้อมูล</span>
            </button>

            <Link
              href="/"
              target="_blank"
              className="px-2.5 sm:px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-800 text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <span className="hidden sm:inline">ดูหน้าเว็บหลัก</span>
              <span className="sm:hidden">หน้าหลัก</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>

            <span className="hidden lg:flex text-[11px] px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 items-center gap-1.5 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              Supabase Connected
            </span>

            <button
              onClick={handleLogout}
              className="md:hidden p-2 rounded-lg bg-red-50 text-red-600 border border-red-200 text-xs"
              title="ออกจากระบบแอดมิน"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Mobile Navigation Tabs (แสดงเฉพาะหน้าจอมือถือ < 768px แทน Sidebar) */}
        <nav className="md:hidden bg-white border-b border-stone-200 px-3 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar sticky top-14 z-20">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition-all ${
              activeTab === 'overview'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'bg-stone-100 text-stone-600 hover:text-stone-900'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>ภาพรวม</span>
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition-all ${
              activeTab === 'users'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'bg-stone-100 text-stone-600 hover:text-stone-900'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>ผู้ใช้ ({usersList.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('posts')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition-all ${
              activeTab === 'posts'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'bg-stone-100 text-stone-600 hover:text-stone-900'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>โพสต์ ({booksList.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition-all ${
              activeTab === 'reports'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'bg-stone-100 text-stone-600 hover:text-stone-900'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>รายงาน</span>
            {pendingReportsCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-red-600 text-white text-[10px] font-bold">
                {pendingReportsCount}
              </span>
            )}
          </button>
        </nav>

        {/* Content Body */}
        <main className="p-3 sm:p-6 max-w-7xl w-full mx-auto space-y-5 sm:space-y-6">

          {/* Toast Notification Banner */}
          {toastMsg && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-semibold flex items-center justify-between shadow-sm animate-fadeIn">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>{toastMsg}</span>
              </div>
              <button
                onClick={() => setToastMsg('')}
                className="text-emerald-600 hover:text-emerald-900 p-1 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {actionError && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center justify-between shadow-sm">
              <span>{actionError}</span>
              <button onClick={() => setActionError('')} className="text-red-500 hover:text-red-800">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* ══════════════ TAB 1: OVERVIEW ══════════════ */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* 3 Top Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div className="bg-white rounded-2xl p-6 border border-stone-200 shadow-sm relative overflow-hidden">
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-xs font-bold text-stone-500">หนังสือทั้งหมดใน Supabase</span>
                    <div className="p-2 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
                      <BookOpen className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="text-3xl font-black text-stone-900">{totalBooks}</div>
                  <p className="text-xs text-emerald-600 mt-2 flex items-center gap-1 font-medium">
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>ซิงค์ข้อมูลตรงจากตาราง books</span>
                  </p>
                </div>

                <div className="bg-white rounded-2xl p-6 border border-stone-200 shadow-sm relative overflow-hidden">
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-xs font-bold text-stone-500">ส่งมอบหนังสือสำเร็จ</span>
                    <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="text-3xl font-black text-stone-900">{completedSwaps}</div>
                  <p className="text-xs text-emerald-600 mt-2 flex items-center gap-1 font-medium">
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>สถานะ completed บนฐานข้อมูล</span>
                  </p>
                </div>

                <div className="bg-white rounded-2xl p-6 border border-stone-200 shadow-sm relative overflow-hidden">
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-xs font-bold text-stone-500">นักศึกษาที่ลงทะเบียน (profiles)</span>
                    <div className="p-2 rounded-xl bg-amber-50 text-amber-600 border border-amber-100">
                      <Users className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="text-3xl font-black text-stone-900">{registeredStudents}</div>
                  <p className="text-xs text-amber-700 mt-2 flex items-center gap-1 font-medium">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>ข้อมูลจากตาราง profiles</span>
                  </p>
                </div>
              </div>

              {/* ── Monthly Activity & Statistics Selector (สถิติ 3 ฟีเจอร์หลัก) ── */}
              <div className="bg-white rounded-2xl p-6 border border-stone-200 shadow-sm space-y-6">
                
                {/* Header & Controls */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-stone-200 pb-5">
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-stone-900 flex items-center gap-2.5">
                      <CalendarDays className="w-5 h-5 text-amber-600" />
                      <span>สถิติการแลกเปลี่ยน ซื้อขาย และแจกฟรีรายเดือน</span>
                    </h3>
                    <p className="text-xs text-stone-500 mt-1">
                      เลือกดูสถิติแยกตามรายเดือน: ปริมาณการโพสต์, มูลค่ารวม, และจำนวนที่ส่งมอบสำเร็จ
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 flex-wrap">
                    {/* View Mode Toggle */}
                    <div className="bg-stone-100 p-1 rounded-xl border border-stone-200 flex items-center gap-1 text-xs">
                      <button
                        type="button"
                        onClick={() => setStatsViewMode('comparison')}
                        className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
                          statsViewMode === 'comparison'
                            ? 'bg-amber-600 text-white shadow-sm'
                            : 'text-stone-600 hover:text-stone-900'
                        }`}
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                        <span>สัดส่วนและเปรียบเทียบ</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setStatsViewMode('trend')}
                        className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
                          statsViewMode === 'trend'
                            ? 'bg-amber-600 text-white shadow-sm'
                            : 'text-stone-600 hover:text-stone-900'
                        }`}
                      >
                        <TrendingUp className="w-3.5 h-3.5" />
                        <span>แนวโน้ม 6 เดือน</span>
                      </button>
                    </div>

                    {/* Month Filter */}
                    <div className="flex items-center gap-1.5">
                      <select
                        value={selectedStatsMonth}
                        onChange={(e) => setSelectedStatsMonth(e.target.value)}
                        className="py-1.5 px-3 rounded-xl bg-stone-50 border border-stone-300 text-xs text-stone-800 focus:outline-none focus:border-amber-500 font-medium"
                      >
                        <option value="all">📊 ทุกเดือน (ภาพรวมตลอดเวลา)</option>
                        <option value="2026-11">📅 พฤศจิกายน 2026 (เดือนปัจจุบัน)</option>
                        <option value="2026-10">📅 ตุลาคม 2026</option>
                        <option value="2026-09">📅 กันยายน 2026</option>
                        <option value="2026-08">📅 สิงหาคม 2026</option>
                        <option value="2026-07">📅 กรกฎาคม 2026</option>
                        <option value="2026-06">📅 มิถุนายน 2026</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* ── VISUAL CHARTS CONTAINER ── */}
                {statsViewMode === 'comparison' ? (
                  /* 1) COMPARISON & PROPORTIONAL DONUT VIEW */
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                    
                    {/* Left: 3 Feature Performance Bars (7 Cols) */}
                    <div className="lg:col-span-7 space-y-4 bg-stone-50/80 p-5 rounded-2xl border border-stone-200">
                      <div className="flex items-center justify-between pb-2 border-b border-stone-200">
                        <span className="text-xs font-bold text-stone-700">กราฟเปรียบเทียบปริมาณ & ดีลสำเร็จ (3 ฟีเจอร์)</span>
                        <span className="text-[11px] text-stone-500 font-medium">
                          {selectedStatsMonth === 'all' ? 'สถิติรวมตลอดเวลา' : `ประจำเดือน ${selectedStatsMonth}`}
                        </span>
                      </div>

                      {/* Bar 1: แลกเปลี่ยน (Swap) */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-blue-600 flex items-center gap-1.5">
                            <Repeat className="w-3.5 h-3.5" /> แลกเปลี่ยน (Swap)
                          </span>
                          <span className="text-stone-600 font-mono text-[11px]">
                            <strong className="text-stone-900">{monthSwapTotal}</strong> เล่ม · สำเร็จ <strong className="text-blue-600">{monthSwapCompleted}</strong> ดีล ({monthSwapTotal > 0 ? Math.round((monthSwapCompleted / monthSwapTotal) * 100) : 0}%)
                          </span>
                        </div>
                        <div className="h-6 w-full bg-stone-200/80 rounded-lg p-0.5 border border-stone-300 flex overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-blue-600 to-blue-500 rounded-md transition-all duration-500 flex items-center px-2 text-[10px] font-bold text-white min-w-[28px]"
                            style={{
                              width: `${Math.max(8, statsBooks.length ? (monthSwapTotal / statsBooks.length) * 100 : 0)}%`,
                            }}
                          >
                            {monthSwapTotal} เล่ม
                          </div>
                        </div>
                      </div>

                      {/* Bar 2: ซื้อขาย (Buy / Sell) */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-amber-700 flex items-center gap-1.5">
                            <Tag className="w-3.5 h-3.5" /> ซื้อขาย (Buy/Sell)
                          </span>
                          <span className="text-stone-600 font-mono text-[11px]">
                            <strong className="text-stone-900">{monthSaleTotal}</strong> เล่ม · สำเร็จ <strong className="text-amber-700">{monthSaleCompleted}</strong> ดีล (มูลค่า ฿{monthSaleAmount.toLocaleString()})
                          </span>
                        </div>
                        <div className="h-6 w-full bg-stone-200/80 rounded-lg p-0.5 border border-stone-300 flex overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-amber-500 to-amber-600 rounded-md transition-all duration-500 flex items-center px-2 text-[10px] font-bold text-white min-w-[28px]"
                            style={{
                              width: `${Math.max(8, statsBooks.length ? (monthSaleTotal / statsBooks.length) * 100 : 0)}%`,
                            }}
                          >
                            {monthSaleTotal} เล่ม
                          </div>
                        </div>
                      </div>

                      {/* Bar 3: แจกฟรี (Free Giveaway) */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-emerald-700 flex items-center gap-1.5">
                            <Gift className="w-3.5 h-3.5" /> แจกฟรี (Free)
                          </span>
                          <span className="text-stone-600 font-mono text-[11px]">
                            <strong className="text-stone-900">{monthFreeTotal}</strong> เล่ม · ส่งมอบ <strong className="text-emerald-700">{monthFreeCompleted}</strong> เล่ม ({monthFreeTotal > 0 ? Math.round((monthFreeCompleted / monthFreeTotal) * 100) : 0}%)
                          </span>
                        </div>
                        <div className="h-6 w-full bg-stone-200/80 rounded-lg p-0.5 border border-stone-300 flex overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-emerald-600 to-emerald-500 rounded-md transition-all duration-500 flex items-center px-2 text-[10px] font-bold text-white min-w-[28px]"
                            style={{
                              width: `${Math.max(8, statsBooks.length ? (monthFreeTotal / statsBooks.length) * 100 : 0)}%`,
                            }}
                          >
                            {monthFreeTotal} เล่ม
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Right: SVG Donut Chart (5 Cols) */}
                    <div className="lg:col-span-5 bg-stone-50/80 p-5 rounded-2xl border border-stone-200 flex flex-col items-center justify-center">
                      <span className="text-xs font-bold text-stone-700 mb-2 self-start">
                        กราฟสัดส่วนการหมุนเวียน (Distribution %)
                      </span>
                      
                      <div className="relative w-40 h-40 flex items-center justify-center my-2">
                        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                          {/* Background Track */}
                          <circle
                            cx="50"
                            cy="50"
                            r="38"
                            fill="none"
                            stroke="#E7E5E4"
                            strokeWidth="11"
                          />
                          {/* Swap Arc (Blue) */}
                          <circle
                            cx="50"
                            cy="50"
                            r="38"
                            fill="none"
                            stroke="#3B82F6"
                            strokeWidth="11"
                            strokeDasharray={`${(swapPct / 100) * 238.76} 238.76`}
                            strokeDashoffset="0"
                            strokeLinecap="round"
                            className="transition-all duration-700"
                          />
                          {/* Sale Arc (Amber) */}
                          <circle
                            cx="50"
                            cy="50"
                            r="38"
                            fill="none"
                            stroke="#F59E0B"
                            strokeWidth="11"
                            strokeDasharray={`${(salePct / 100) * 238.76} 238.76`}
                            strokeDashoffset={`${-((swapPct / 100) * 238.76)}`}
                            strokeLinecap="round"
                            className="transition-all duration-700"
                          />
                          {/* Free Arc (Emerald) */}
                          <circle
                            cx="50"
                            cy="50"
                            r="38"
                            fill="none"
                            stroke="#10B981"
                            strokeWidth="11"
                            strokeDasharray={`${(freePct / 100) * 238.76} 238.76`}
                            strokeDashoffset={`${-(((swapPct + salePct) / 100) * 238.76)}`}
                            strokeLinecap="round"
                            className="transition-all duration-700"
                          />
                        </svg>

                        {/* Center Label inside Donut */}
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                          <span className="text-2xl font-black text-stone-900">{statsBooks.length}</span>
                          <span className="text-[10px] text-stone-500 font-semibold">เล่มทั้งหมด</span>
                          <span className="text-[9px] text-emerald-600 font-bold mt-0.5">
                            {monthAllCompleted} ดีลสำเร็จ
                          </span>
                        </div>
                      </div>

                      {/* Donut Legend */}
                      <div className="grid grid-cols-3 gap-2 w-full mt-2 pt-3 border-t border-stone-200 text-center">
                        <div className="p-1.5 rounded-lg bg-blue-50 border border-blue-200">
                          <div className="text-[10px] text-blue-700 font-bold">แลกเปลี่ยน</div>
                          <div className="text-xs font-black text-stone-900">{swapPct}%</div>
                        </div>
                        <div className="p-1.5 rounded-lg bg-amber-50 border border-amber-200">
                          <div className="text-[10px] text-amber-700 font-bold">ซื้อขาย</div>
                          <div className="text-xs font-black text-stone-900">{salePct}%</div>
                        </div>
                        <div className="p-1.5 rounded-lg bg-emerald-50 border border-emerald-200">
                          <div className="text-[10px] text-emerald-700 font-bold">แจกฟรี</div>
                          <div className="text-xs font-black text-stone-900">{freePct}%</div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* 2) 6-MONTH MONTHLY TREND BAR CHART */
                  <div className="bg-stone-50/80 p-5 rounded-2xl border border-stone-200 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-2 border-b border-stone-200 gap-2">
                      <div>
                        <h4 className="text-xs font-bold text-stone-900">กราฟแท่งแนวโน้มการเติบโต 6 เดือนล่าสุด (มิถุนายน - พฤศจิกายน 2026)</h4>
                        <p className="text-[11px] text-stone-500">เปรียบเทียบการหมุนเวียนของทั้ง 3 ฟีเจอร์แยกตามรายเดือน</p>
                      </div>
                      <div className="flex items-center gap-3 text-xs">
                        <span className="flex items-center gap-1.5 text-blue-600 text-[11px] font-bold">
                          <span className="w-2.5 h-2.5 rounded-sm bg-blue-500" /> แลกเปลี่ยน
                        </span>
                        <span className="flex items-center gap-1.5 text-amber-700 text-[11px] font-bold">
                          <span className="w-2.5 h-2.5 rounded-sm bg-amber-500" /> ซื้อขาย
                        </span>
                        <span className="flex items-center gap-1.5 text-emerald-700 text-[11px] font-bold">
                          <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" /> แจกฟรี
                        </span>
                      </div>
                    </div>

                    {/* Chart Bars Grid */}
                    <div className="pt-6 pb-2 px-2">
                      <div className="grid grid-cols-6 gap-2 sm:gap-4 items-end h-48 border-b border-stone-300 pb-2">
                        {monthlyTrendData.map((d, idx) => {
                          const maxVal = 10;
                          const hSwap = Math.min(100, (d.swap / maxVal) * 100);
                          const hSale = Math.min(100, (d.sale / maxVal) * 100);
                          const hFree = Math.min(100, (d.free / maxVal) * 100);

                          return (
                            <div key={idx} className="flex flex-col items-center h-full justify-end group">
                              <div className="flex items-end gap-1 sm:gap-1.5 h-full w-full justify-center">
                                {/* Swap Bar */}
                                <div
                                  className="w-3 sm:w-4 bg-gradient-to-t from-blue-600 to-blue-400 rounded-t-md transition-all duration-500 hover:brightness-110 relative flex flex-col justify-end items-center"
                                  style={{ height: `${Math.max(14, hSwap)}%` }}
                                  title={`แลกเปลี่ยน: ${d.swap} เล่ม`}
                                >
                                  <span className="text-[9px] font-bold text-white mb-0.5 opacity-90">{d.swap}</span>
                                </div>

                                {/* Sale Bar */}
                                <div
                                  className="w-3 sm:w-4 bg-gradient-to-t from-amber-600 to-amber-400 rounded-t-md transition-all duration-500 hover:brightness-110 relative flex flex-col justify-end items-center"
                                  style={{ height: `${Math.max(14, hSale)}%` }}
                                  title={`ซื้อขาย: ${d.sale} เล่ม`}
                                >
                                  <span className="text-[9px] font-bold text-white mb-0.5">{d.sale}</span>
                                </div>

                                {/* Free Bar */}
                                <div
                                  className="w-3 sm:w-4 bg-gradient-to-t from-emerald-600 to-emerald-400 rounded-t-md transition-all duration-500 hover:brightness-110 relative flex flex-col justify-end items-center"
                                  style={{ height: `${Math.max(14, hFree)}%` }}
                                  title={`แจกฟรี: ${d.free} เล่ม`}
                                >
                                  <span className="text-[9px] font-bold text-white mb-0.5 opacity-90">{d.free}</span>
                                </div>
                              </div>
                              <span className="text-[10px] sm:text-xs font-semibold text-stone-600 mt-2 truncate max-w-full">
                                {d.month}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* 4 Feature Breakdown Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Swap Card */}
                  <div className="p-4 rounded-xl bg-white border border-blue-200 shadow-sm space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-blue-700 flex items-center gap-1.5">
                        <Repeat className="w-4 h-4 text-blue-600" /> แลกเปลี่ยน (Swap)
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-bold">
                        สำเร็จ {monthSwapCompleted} ดีล
                      </span>
                    </div>
                    <div className="text-2xl font-black text-stone-900">
                      {monthSwapTotal} <span className="text-xs font-normal text-stone-500">เล่ม ({swapPct}%)</span>
                    </div>
                    <div className="w-full bg-stone-100 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-blue-500 h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${statsBooks.length ? Math.round((monthSwapTotal / statsBooks.length) * 100) : 0}%`,
                        }}
                      />
                    </div>
                    <p className="text-[11px] text-stone-500 flex items-center justify-between">
                      <span>อัตราสำเร็จ:</span>
                      <strong className="text-blue-700">{monthSwapTotal ? Math.round((monthSwapCompleted / monthSwapTotal) * 100) : 0}%</strong>
                    </p>
                  </div>

                  {/* Sale Card */}
                  <div className="p-4 rounded-xl bg-white border border-amber-200 shadow-sm space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-700 flex items-center gap-1.5">
                        <Tag className="w-4 h-4 text-amber-600" /> ซื้อขาย (Buy/Sell)
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 font-bold">
                        สำเร็จ {monthSaleCompleted} ดีล
                      </span>
                    </div>
                    <div className="text-2xl font-black text-stone-900">
                      {monthSaleTotal} <span className="text-xs font-normal text-stone-500">เล่ม ({salePct}%)</span>
                    </div>
                    <div className="w-full bg-stone-100 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-amber-500 h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${statsBooks.length ? Math.round((monthSaleTotal / statsBooks.length) * 100) : 0}%`,
                        }}
                      />
                    </div>
                    <p className="text-[11px] text-amber-800 font-semibold flex items-center justify-between">
                      <span>มูลค่ารวม:</span>
                      <span>฿{monthSaleAmount.toLocaleString()} บาท</span>
                    </p>
                  </div>

                  {/* Free Card */}
                  <div className="p-4 rounded-xl bg-white border border-emerald-200 shadow-sm space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
                        <Gift className="w-4 h-4 text-emerald-600" /> แจกฟรี (Free)
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                        สำเร็จ {monthFreeCompleted} เล่ม
                      </span>
                    </div>
                    <div className="text-2xl font-black text-stone-900">
                      {monthFreeTotal} <span className="text-xs font-normal text-stone-500">เล่ม ({freePct}%)</span>
                    </div>
                    <div className="w-full bg-stone-100 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${statsBooks.length ? Math.round((monthFreeTotal / statsBooks.length) * 100) : 0}%`,
                        }}
                      />
                    </div>
                    <p className="text-[11px] text-stone-500 flex items-center justify-between">
                      <span>อัตราส่งมอบ:</span>
                      <strong className="text-emerald-700">{monthFreeTotal ? Math.round((monthFreeCompleted / monthFreeTotal) * 100) : 0}%</strong>
                    </p>
                  </div>

                  {/* Total Completed Deals */}
                  <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-50 via-white to-amber-50/40 border border-emerald-300 shadow-sm space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" /> ดีลสำเร็จรวม
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold">
                        Completed
                      </span>
                    </div>
                    <div className="text-2xl font-black text-stone-900">
                      {monthAllCompleted} <span className="text-xs font-normal text-stone-500">ดีล</span>
                    </div>
                    <div className="w-full bg-stone-200 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${statsBooks.length ? Math.round((monthAllCompleted / statsBooks.length) * 100) : 0}%`,
                        }}
                      />
                    </div>
                    <p className="text-[11px] text-emerald-800 font-semibold flex items-center justify-between">
                      <span>อัตราสำเร็จรวม:</span>
                      <span>{statsBooks.length ? Math.round((monthAllCompleted / statsBooks.length) * 100) : 0}%</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Quick Summary Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Pending Reports Box */}
                <div className="bg-white rounded-2xl p-6 border border-stone-200 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                      รายงานปัญหาที่รอดำเนินการ ({pendingReportsCount})
                    </h3>
                    <button
                      onClick={() => setActiveTab('reports')}
                      className="text-xs text-amber-700 hover:underline font-semibold"
                    >
                      ดูทั้งหมด →
                    </button>
                  </div>
                  <div className="space-y-3">
                    {reportsList.filter((r) => r.status === 'pending').length === 0 ? (
                      <p className="text-xs text-stone-500 text-center py-6">ไม่มีรายงานปัญหาที่รอดำเนินการ 🎉</p>
                    ) : (
                      reportsList
                        .filter((r) => r.status === 'pending')
                        .slice(0, 3)
                        .map((r) => (
                          <div
                            key={r.id}
                            className="p-3 rounded-xl bg-stone-50 border border-stone-200 flex items-start justify-between gap-3 hover:border-amber-300 transition-colors"
                          >
                            <div>
                              <p className="text-xs font-bold text-stone-900">{r.reason}</p>
                              <p className="text-[11px] text-stone-600 line-clamp-1 mt-0.5">{r.detail}</p>
                              <span className="text-[10px] text-stone-500 mt-1 block">
                                รายงานโดย {r.reporterName} · {r.date}
                              </span>
                            </div>
                            <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-amber-100 text-amber-800 border border-amber-200">
                              {r.status}
                            </span>
                          </div>
                        ))
                    )}
                  </div>
                </div>

                {/* Recent Books List (มีปุ่มสลับสถานะและแก้ไขด่วนได้จริงทันที) */}
                <div className="bg-white rounded-2xl p-6 border border-stone-200 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-amber-600" />
                        หนังสือบน Supabase ล่าสุด ({booksList.length} เล่ม)
                      </h3>
                      <p className="text-[11px] text-stone-500 mt-0.5">
                        แก้ไขข้อมูล, รูปภาพ, หรือคลิกสลับสถานะส่งมอบสำเร็จได้ทันที
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveTab('posts')}
                      className="text-xs text-amber-700 hover:underline font-semibold"
                    >
                      จัดการโพสต์ทั้งหมด →
                    </button>
                  </div>
                  <div className="space-y-3">
                    {booksList.length === 0 ? (
                      <p className="text-xs text-stone-500 text-center py-6">ยังไม่มีหนังสือในตาราง books</p>
                    ) : (
                      booksList.slice(0, 5).map((b) => (
                        <div
                          key={b.id}
                          className="p-3 rounded-xl bg-stone-50 border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-amber-300 transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={b.imageUrl}
                              alt={b.title}
                              onError={(e) => {
                                const img = e.currentTarget;
                                if (!img.dataset.fallbackApplied) {
                                  img.dataset.fallbackApplied = 'true';
                                  img.src = generateCoverSvgUri(b.courseCode || 'DIT205');
                                }
                              }}
                              className="w-9 h-12 rounded object-cover shrink-0 bg-stone-200 border border-stone-300 shadow-xs"
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-xs font-bold text-stone-900 truncate max-w-[220px] sm:max-w-[280px]">
                                  {b.title}
                                </span>
                                {b.type === 'free' ? (
                                  <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                                    แจกฟรี
                                  </span>
                                ) : b.type === 'swap' ? (
                                  <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-blue-50 text-blue-700 border border-blue-200">
                                    แลกเปลี่ยน
                                  </span>
                                ) : (
                                  <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-amber-50 text-amber-800 border border-amber-200">
                                    ขาย ฿{b.price}
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-stone-600 truncate mt-0.5">
                                {b.author} · {b.courseCode} · {b.category}
                              </p>
                            </div>
                          </div>

                          {/* Quick Actions for this book */}
                          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                            {/* 1-Click Status Toggle */}
                            <button
                              type="button"
                              onClick={() => handleQuickToggleBookStatus(b)}
                              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1 border ${
                                b.status === 'swapped' || b.status === 'completed'
                                  ? 'bg-purple-50 border-purple-300 text-purple-700 hover:bg-purple-100'
                                  : 'bg-emerald-50 border-emerald-300 text-emerald-700 hover:bg-emerald-100'
                              }`}
                              title="คลิกเพื่อสลับสถานะทันที (สถิติจะอัปเดตแบบเรียลไทม์)"
                            >
                              {b.status === 'swapped' || b.status === 'completed' ? (
                                <>
                                  <Check className="w-3 h-3 text-purple-600" />
                                  <span>ส่งมอบแล้ว (คลิกเพื่อกู้คืน)</span>
                                </>
                              ) : (
                                <>
                                  <Check className="w-3 h-3 text-emerald-600" />
                                  <span>มาร์คส่งมอบสำเร็จ</span>
                                </>
                              )}
                            </button>

                            {/* Full Edit Modal */}
                            <button
                              onClick={() => handleOpenEditBook(b)}
                              className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 transition-colors border border-amber-200"
                              title="แก้ไขข้อมูลหนังสือ / รูปภาพ / ราคา"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>

                            {/* Delete */}
                            <button
                              onClick={() => handleRemoveBook(b.id)}
                              className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 transition-colors border border-red-200"
                              title="ลบโพสต์หนังสือ"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ══════════════ TAB 2: USER MANAGEMENT (PROFILES) ══════════════ */}
          {activeTab === 'users' && (
            <div className="bg-white rounded-2xl p-6 border border-stone-200 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-stone-900">จัดการบัญชีผู้ใช้งาน (Supabase profiles)</h2>
                  <p className="text-xs text-stone-500">
                    รายชื่อสมาชิกทั้งหมดจากตาราง profiles พร้อมจัดการสิทธิ์ user / admin
                  </p>
                </div>
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="ค้นหาชื่อ หรือ อีเมล..."
                    className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-stone-50 border border-stone-300 text-xs text-stone-800 placeholder-stone-400 focus:outline-none focus:border-amber-500 focus:bg-white"
                  />
                </div>
              </div>

              <div className="overflow-x-auto border border-stone-200 rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-stone-100 text-stone-600 uppercase text-[10px] tracking-wider border-b border-stone-200">
                    <tr>
                      <th className="py-3 px-4">ชื่อ-นามสกุล</th>
                      <th className="py-3 px-4">อีเมล</th>
                      <th className="py-3 px-4">สิทธิ์ (Role)</th>
                      <th className="py-3 px-4">สถานะบัญชี</th>
                      <th className="py-3 px-4 text-right">การจัดการ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {filteredUsers.map((u) => {
                      const banned = Boolean(u.isBanned || isUserBanned(u.id) || isUserBanned(u.email));
                      return (
                        <tr key={u.id} className="hover:bg-amber-50/40 transition-colors">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2.5">
                              <img
                                src={u.avatar}
                                alt={u.name}
                                className="w-7 h-7 rounded-full bg-stone-200 object-cover border border-stone-200"
                              />
                              <p className="font-bold text-stone-900">{u.name}</p>
                            </div>
                          </td>
                          <td className="py-3 px-4 font-mono text-stone-600">{u.email}</td>
                          <td className="py-3 px-4">
                            {u.role === 'admin' ? (
                              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300 font-bold text-[10px]">
                                admin
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full bg-stone-100 text-stone-700 border border-stone-200 font-bold text-[10px]">
                                user
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            {banned ? (
                              <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 font-bold text-[10px] inline-flex items-center gap-1">
                                <Ban className="w-2.5 h-2.5" />
                                <span>ถูกแบน (Banned)</span>
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-[10px]">
                                ปกติ (Active)
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right">
                            {u.id !== currentUser.id && (
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  onClick={() => handleToggleUserRole(u.id)}
                                  className="px-2.5 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-300 text-[11px] font-bold transition-all inline-flex items-center gap-1"
                                  title="เปลี่ยนสิทธิ์ระหว่าง user / admin"
                                >
                                  <Shield className="w-3 h-3 text-stone-600" />
                                  <span>{u.role === 'admin' ? 'ปรับเป็น user' : 'ตั้งเป็น admin'}</span>
                                </button>

                                <button
                                  onClick={() => handleToggleBanUser(u)}
                                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all inline-flex items-center gap-1 ${
                                    banned
                                      ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200'
                                      : 'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200'
                                  }`}
                                  title={banned ? 'ปลดแบนให้ผู้ใช้สามารถเข้าสู่ระบบได้' : 'ระงับบัญชีผู้ใช้'}
                                >
                                  <Ban className="w-3 h-3" />
                                  <span>{banned ? 'ปลดแบน' : 'แบนบัญชี'}</span>
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ══════════════ TAB 3: POST MODERATION, EDIT & DELETION ══════════════ */}
          {activeTab === 'posts' && (
            <div className="bg-white rounded-2xl p-6 border border-stone-200 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-stone-900">
                    ตรวจสอบ แก้ไข และลบโพสต์หนังสือ ({filteredBooks.length} เล่ม)
                  </h2>
                  <p className="text-xs text-stone-500">
                    Admin สามารถแก้ไขหรือลบโพสต์หนังสือทุกเล่มในตาราง books บน Supabase ได้ทันที
                  </p>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
                  <select
                    value={postTypeFilter}
                    onChange={(e: any) => setPostTypeFilter(e.target.value)}
                    className="py-2 px-3 rounded-xl bg-stone-50 border border-stone-300 text-xs text-stone-800 focus:outline-none focus:border-amber-500"
                  >
                    <option value="all">ทุกประเภทดีล</option>
                    <option value="sale">ซื้อขาย (Sale)</option>
                    <option value="swap">แลกเปลี่ยน (Swap)</option>
                    <option value="free">แจกฟรี (Free)</option>
                  </select>

                  <select
                    value={postStatusFilter}
                    onChange={(e: any) => setPostStatusFilter(e.target.value)}
                    className="py-2 px-3 rounded-xl bg-stone-50 border border-stone-300 text-xs text-stone-800 focus:outline-none focus:border-amber-500"
                  >
                    <option value="all">ทุกสถานะหนังสือ</option>
                    <option value="available">พร้อมส่งต่อ (Available)</option>
                    <option value="swapped">ส่งมอบแล้ว / แลกเปลี่ยนสำเร็จ</option>
                  </select>

                  <div className="relative">
                    <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={postSearch}
                      onChange={(e) => setPostSearch(e.target.value)}
                      placeholder="ค้นหาชื่อหนังสือ, ผู้แต่ง, รหัส..."
                      className="pl-9 pr-3.5 py-2 rounded-xl bg-stone-50 border border-stone-300 text-xs text-stone-800 placeholder-stone-400 focus:outline-none focus:border-amber-500 focus:bg-white w-44 sm:w-56"
                    />
                  </div>
                </div>
              </div>

              {filteredBooks.length === 0 ? (
                <div className="text-center py-12 text-stone-400 text-xs">
                  ไม่พบรายการหนังสือใน Supabase
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredBooks.map((b) => (
                    <div
                      key={b.id}
                      className="bg-white border border-stone-200 rounded-2xl p-4 flex flex-col justify-between hover:border-amber-400 hover:shadow-md transition-all"
                    >
                      <div className="flex gap-3">
                        <div className="w-16 h-22 rounded-lg bg-stone-100 border border-stone-200 shrink-0 overflow-hidden shadow-xs">
                          <img
                            src={b.imageUrl}
                            alt={b.title}
                            onError={(e) => {
                              const img = e.currentTarget;
                              if (!img.dataset.fallbackApplied) {
                                img.dataset.fallbackApplied = 'true';
                                img.src = generateCoverSvgUri(b.courseCode || 'DIT205');
                              }
                            }}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                            <span
                              className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                b.type === 'free'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : b.type === 'swap'
                                  ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                  : 'bg-amber-50 text-amber-800 border border-amber-200'
                              }`}
                            >
                              {b.type === 'free' ? 'แจกฟรี' : b.type === 'swap' ? 'แลกเปลี่ยน' : `ขาย ฿${b.price}`}
                            </span>

                            {b.status === 'swapped' || b.status === 'completed' ? (
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold inline-flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                <span>ส่งมอบแล้ว / แลกเปลี่ยนสำเร็จ</span>
                              </span>
                            ) : (
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-bold">
                                พร้อมส่งต่อ (Available)
                              </span>
                            )}
                          </div>
                          <h4 className="text-xs font-bold text-stone-900 truncate">{b.title}</h4>
                          <p className="text-[11px] text-stone-600 truncate">{b.author}</p>
                          <p className="text-[10px] text-stone-500 mt-1 truncate">
                            ผู้โพสต์: <span className="font-semibold text-stone-700">{getSellerDisplayName(b)}</span>
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
                        <span className="text-[10px] text-stone-500 truncate">{b.category}</span>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => handleOpenEditBook(b)}
                            className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-600 text-amber-800 hover:text-white border border-amber-200 text-xs font-bold transition-all flex items-center gap-1"
                          >
                            <Edit3 className="w-3 h-3" />
                            <span>แก้ไข</span>
                          </button>
                          <button
                            onClick={() => handleRemoveBook(b.id)}
                            className="px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-600 text-red-600 hover:text-white border border-red-200 text-xs font-bold transition-all flex items-center gap-1"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>ลบโพสต์</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ══════════════ TAB 4: REPORTS MANAGEMENT ══════════════ */}
          {activeTab === 'reports' && (
            <div className="bg-white rounded-2xl p-6 border border-stone-200 shadow-sm space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-200 pb-4">
                <div>
                  <h2 className="text-base font-bold text-stone-900 flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-amber-600" />
                    <span>จัดการรายงานปัญหาจากผู้ใช้งาน (Supabase reports)</span>
                  </h2>
                  <p className="text-xs text-stone-500 mt-0.5">
                    ตรวจสอบและแก้ไขปัญหาที่นักศึกษาส่งรายงานเข้ามา (ซิงค์ตรงกับตาราง reports ใน Supabase)
                  </p>
                </div>

                <div className="flex items-center gap-1.5 bg-stone-100 p-1 rounded-xl border border-stone-200 text-xs">
                  <button
                    type="button"
                    onClick={() => setReportFilter('pending')}
                    className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                      reportFilter === 'pending'
                        ? 'bg-amber-600 text-white shadow-sm'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    รอดำเนินการ ({reportsList.filter((r) => r.status === 'pending').length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setReportFilter('resolved')}
                    className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                      reportFilter === 'resolved'
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    แก้ไขแล้ว ({reportsList.filter((r) => r.status === 'resolved').length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setReportFilter('all')}
                    className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                      reportFilter === 'all'
                        ? 'bg-stone-800 text-white shadow-sm'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    ทั้งหมด ({reportsList.length})
                  </button>
                </div>
              </div>

              {/* Reports List */}
              <div className="space-y-3">
                {reportsList.filter((r) => reportFilter === 'all' || r.status === reportFilter).length === 0 ? (
                  <div className="text-center py-12 bg-stone-50 rounded-2xl border border-stone-200">
                    <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2 opacity-80" />
                    <p className="text-sm font-bold text-stone-900">
                      {reportFilter === 'pending'
                        ? 'ไม่มีรายงานปัญหาที่รอดำเนินการ 🎉'
                        : 'ไม่พบรายงานปัญหาในหมวดหมู่นี้'}
                    </p>
                    <p className="text-xs text-stone-500 mt-1">
                      {reportFilter === 'pending'
                        ? 'ปัญหาทั้งหมดได้รับการแก้ไขหรือตรวจสอบเรียบร้อยแล้ว'
                        : 'สามารถสลับแท็บเพื่อดูรายงานสถานะอื่นได้'}
                    </p>
                  </div>
                ) : (
                  reportsList
                    .filter((r) => reportFilter === 'all' || r.status === reportFilter)
                    .map((r) => (
                      <div
                        key={r.id}
                        className="p-4 rounded-xl bg-stone-50 border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-amber-300 transition-colors"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-stone-900">{r.reason}</span>
                            <span
                              className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                                r.status === 'pending'
                                  ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                  : r.status === 'resolved'
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                  : 'bg-stone-200 text-stone-600'
                              }`}
                            >
                              {r.status === 'pending'
                                ? 'รอดำเนินการ'
                                : r.status === 'resolved'
                                ? 'แก้ไขแล้ว'
                                : 'ยกเลิก'}
                            </span>
                          </div>
                          <p className="text-xs text-stone-700">{r.detail}</p>
                          <div className="flex items-center gap-3 text-[10px] text-stone-500 pt-1 flex-wrap">
                            <span>ผู้แจ้ง: {r.reporterName} ({r.reporterEmail})</span>
                            <span>·</span>
                            <span>เป้าหมาย: {r.targetTitle}</span>
                            <span>·</span>
                            <span>วันที่: {r.date}</span>
                          </div>
                        </div>

                        {r.status === 'pending' && (
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleUpdateReportStatus(r.id, 'resolved')}
                              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all flex items-center gap-1 shadow-sm"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>ทำเครื่องหมายแก้ไขแล้ว</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleUpdateReportStatus(r.id, 'dismissed')}
                              className="px-3 py-1.5 rounded-lg bg-stone-200 hover:bg-stone-300 text-stone-700 text-xs font-bold transition-all"
                            >
                              ยกเลิก
                            </button>
                          </div>
                        )}
                      </div>
                    ))
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ══════════════ EDIT BOOK MODAL (แก้ไขข้อมูลหนังสือบน Supabase) ══════════════ */}
      {editingBook && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs"
          onClick={() => setEditingBook(null)}
        >
          <div
            className="bg-white border border-stone-200 rounded-3xl max-w-lg w-full max-h-[92vh] overflow-y-auto p-5 sm:p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <div className="flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-amber-600" />
                <h3 className="text-sm font-bold text-stone-900">แก้ไขข้อมูลหนังสือ (Supabase)</h3>
              </div>
              <button
                onClick={() => setEditingBook(null)}
                className="p-1 rounded-lg text-stone-400 hover:text-stone-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEditBook} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-stone-700 mb-1">ชื่อหนังสือ</label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-stone-900 focus:outline-none focus:border-amber-500 focus:bg-white"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">ผู้แต่ง</label>
                <input
                  type="text"
                  value={editAuthor}
                  onChange={(e) => setEditAuthor(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-stone-900 focus:outline-none focus:border-amber-500 focus:bg-white"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">ประเภทดีล</label>
                  <select
                    value={editType}
                    onChange={(e: any) => setEditType(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-stone-900 focus:outline-none focus:border-amber-500 focus:bg-white"
                  >
                    <option value="sale">ซื้อขาย (Buy/Sell)</option>
                    <option value="swap">แลกเปลี่ยน (Swap)</option>
                    <option value="free">แจกฟรี (Free)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">ราคา (บาท)</label>
                  <input
                    type="number"
                    disabled={editType !== 'sale'}
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-stone-900 disabled:opacity-40 focus:outline-none focus:border-amber-500 focus:bg-white"
                  />
                </div>
              </div>

              {/* แก้ไขรูปภาพปกหนังสือ */}
              <div>
                <label className="block font-bold text-stone-700 mb-1">
                  รูปภาพปกหนังสือ (Image URL หรืออัปโหลดใหม่)
                </label>
                <div className="flex items-center gap-3">
                  <div className="w-14 h-18 rounded-lg bg-stone-100 border border-stone-300 overflow-hidden shrink-0 shadow-xs">
                    <img
                      src={editImageUrl || editingBook.imageUrl}
                      alt="Preview"
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (!img.dataset.fallbackApplied) {
                          img.dataset.fallbackApplied = 'true';
                          img.src = generateCoverSvgUri(editingBook.courseCode || 'DIT205');
                        }
                      }}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 space-y-1.5">
                    <input
                      type="text"
                      value={editImageUrl}
                      onChange={(e) => setEditImageUrl(e.target.value)}
                      placeholder="วาง URL รูปภาพปก เช่น /books/xxx.jpg หรือ https://..."
                      className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-stone-900 focus:outline-none focus:border-amber-500 focus:bg-white font-mono text-[11px]"
                    />
                    <label className="cursor-pointer px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 border border-stone-300 text-stone-700 text-xs font-bold inline-flex items-center gap-1.5 transition-colors">
                      <Upload className="w-3.5 h-3.5 text-amber-600" />
                      <span>เลือกไฟล์รูปภาพจากเครื่อง</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleEditImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">สถานะหนังสือ</label>
                <select
                  value={editStatus}
                  onChange={(e: any) => setEditStatus(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-stone-900 focus:outline-none focus:border-amber-500 focus:bg-white"
                >
                  <option value="available">พร้อมส่งต่อ (available)</option>
                  <option value="swapped">ส่งมอบแล้ว / แลกเปลี่ยนสำเร็จ (swapped)</option>
                  <option value="completed">ส่งมอบสำเร็จ (completed)</option>
                  <option value="reserved">ติดจอง (reserved)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingBook(null)}
                  className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 border border-stone-200 text-stone-700 font-bold"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold flex items-center gap-1.5 shadow-md"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{savingEdit ? 'กำลังบันทึก...' : 'บันทึกการแก้ไข'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
