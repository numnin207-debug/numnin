'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  BookOpen,
  Plus,
  MessageCircle,
  ShieldCheck,
  LogOut,
  CheckCircle2,
  Trash2,
  RefreshCw,
  ArrowLeft,
  Edit3,
  X,
  Save,
  ExternalLink,
  AlertTriangle,
  Sparkles,
  User as UserIcon,
  Mail,
  Tag,
  Repeat,
  Gift,
  BookMarked,
} from 'lucide-react';
import { Book, ListingType } from '@/lib/types';
import { useAuth } from '@/lib/authContext';
import { supabase } from '@/lib/supabase';
import {
  mapSupabaseRowToBook,
  updateBookStatus,
  deleteBook,
  updateBook,
} from '@/lib/storage';
import { generateCoverSvgUri } from '@/lib/textbookCovers';

export default function MyPostsPage() {
  const router = useRouter();
  const { currentUser, isAdmin, loading: authLoading, logout, unreadCount } = useAuth();

  const [authUserId, setAuthUserId] = useState<string | null>(null);
  const [authUserEmail, setAuthUserEmail] = useState<string>('');
  const [myBooks, setMyBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | 'available' | 'completed'>('all');
  const [toastMsg, setToastMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Confirm Delete Modal State
  const [bookToDelete, setBookToDelete] = useState<Book | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Confirm Complete Modal State
  const [bookToComplete, setBookToComplete] = useState<Book | null>(null);
  const [completingId, setCompletingId] = useState<string | null>(null);

  // Quick Edit Modal State
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editAuthor, setEditAuthor] = useState('');
  const [editType, setEditType] = useState<ListingType>('sale');
  const [editPrice, setEditPrice] = useState('0');
  const [savingEdit, setSavingEdit] = useState(false);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 4000);
  };

  // ดึงข้อมูลผู้ใช้ปัจจุบันจาก supabase.auth.getUser() แล้ว Query ตาราง books เฉพาะ user_id ของตัวเอง
  const fetchMyBooks = useCallback(async (isManualRefresh = false) => {
    try {
      if (isManualRefresh) {
        setSyncing(true);
      } else {
        setLoading(true);
      }
      setErrorMsg('');

      const {
        data: { user },
      } = await supabase.auth.getUser();

      const uid = user?.id || currentUser?.id || null;
      setAuthUserId(uid);
      setAuthUserEmail(user?.email || currentUser?.email || '');

      if (!uid) {
        setMyBooks([]);
        return;
      }

      const { data, error } = await supabase
        .from('books')
        .select('*')
        .eq('user_id', uid)
        .order('id', { ascending: false });

      if (error) {
        console.error('[MyPosts] Supabase query error:', error.message);
        setErrorMsg(`ไม่สามารถโหลดรายการโพสต์จาก Supabase ได้: ${error.message}`);
        return;
      }

      const mapped = (data || []).map((row) => {
        const b = mapSupabaseRowToBook(row);
        if (currentUser) {
          b.seller = currentUser;
        }
        return b;
      });
      setMyBooks(mapped);
    } catch (err: any) {
      console.error('[MyPosts] fetch error:', err);
      setErrorMsg(err.message || 'เกิดข้อผิดพลาดในการโหลดข้อมูล');
    } finally {
      setLoading(false);
      setSyncing(false);
    }
  }, [currentUser]);

  useEffect(() => {
    if (!authLoading) {
      fetchMyBooks();
    }
  }, [authLoading, fetchMyBooks]);

  // ปุ่ม "ยืนยันส่งมอบสำเร็จ" -> อัปเดตคอลัมน์ status ใน Supabase เป็น 'completed' (เฉพาะเจ้าของโพสต์เท่านั้น)
  const handleConfirmComplete = async () => {
    if (!bookToComplete) return;
    const target = bookToComplete;
    const targetOwnerId = target.user_id || target.sellerId || '';
    if (!authUserId || String(targetOwnerId) !== String(authUserId)) {
      setErrorMsg('เฉพาะเจ้าของโพสต์หนังสือเท่านั้นที่สามารถยืนยันการส่งมอบสำเร็จได้');
      setBookToComplete(null);
      return;
    }
    setCompletingId(target.id);
    setErrorMsg('');
    try {
      await updateBookStatus(target.id, 'completed');
      setMyBooks((prev) =>
        prev.map((b) => (String(b.id) === String(target.id) ? { ...b, status: 'completed' } : b))
      );
      setBookToComplete(null);
      showToast(`🎉 ยืนยันส่งมอบสำเร็จสำหรับ "${target.title}" เรียบร้อยแล้ว`);
    } catch (err: any) {
      setErrorMsg(`ไม่สามารถอัปเดตสถานะได้: ${err.message || 'เกิดข้อผิดพลาด'}`);
    } finally {
      setCompletingId(null);
    }
  };

  // ปุ่ม "ลบประกาศ" -> ลบรายการออกจากตาราง books ใน Supabase
  const handleConfirmDelete = async () => {
    if (!bookToDelete) return;
    const target = bookToDelete;
    setDeletingId(target.id);
    setErrorMsg('');
    try {
      await deleteBook(target.id);
      setMyBooks((prev) => prev.filter((b) => String(b.id) !== String(target.id)));
      setBookToDelete(null);
      showToast(`🗑️ ลบประกาศ "${target.title}" ออกจากระบบเรียบร้อยแล้ว`);
    } catch (err: any) {
      setErrorMsg(`ไม่สามารถลบประกาศได้: ${err.message || 'เกิดข้อผิดพลาด'}`);
    } finally {
      setDeletingId(null);
    }
  };

  // เปิด Modal แก้ไขข้อมูลหนังสือ
  const handleOpenEdit = (b: Book) => {
    setEditingBook(b);
    setEditTitle(b.title);
    setEditAuthor(b.author);
    setEditType(b.type);
    setEditPrice(String(b.price || 0));
  };

  // บันทึกการแก้ไขหนังสือ
  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBook) return;
    setSavingEdit(true);
    setErrorMsg('');
    try {
      const parsedPrice = editType === 'sale' ? Math.max(0, Number(editPrice || 0)) : 0;
      const updated = await updateBook(editingBook.id, {
        title: editTitle.trim(),
        author: editAuthor.trim(),
        type: editType,
        price: parsedPrice,
      });
      if (updated) {
        setMyBooks((prev) =>
          prev.map((b) => (String(b.id) === String(editingBook.id) ? { ...b, ...updated } : b))
        );
        showToast(`✓ บันทึกการแก้ไข "${editTitle.trim()}" เรียบร้อยแล้ว`);
      }
      setEditingBook(null);
    } catch (err: any) {
      setErrorMsg(`ไม่สามารถแก้ไขข้อมูลได้: ${err.message || 'เกิดข้อผิดพลาด'}`);
    } finally {
      setSavingEdit(false);
    }
  };

  // สรุปสถิติโพสต์ของฉัน
  const totalCount = myBooks.length;
  const availableCount = myBooks.filter(
    (b) => b.status !== 'completed' && b.status !== 'swapped'
  ).length;
  const completedCount = myBooks.filter(
    (b) => b.status === 'completed' || b.status === 'swapped'
  ).length;

  const filteredBooks = myBooks.filter((b) => {
    if (statusFilter === 'available') return b.status !== 'completed' && b.status !== 'swapped';
    if (statusFilter === 'completed') return b.status === 'completed' || b.status === 'swapped';
    return true;
  });

  const displayName =
    currentUser?.name ||
    (authUserEmail ? authUserEmail.split('@')[0] : 'นักศึกษา ม.รังสิต');
  const displayEmail = authUserEmail || currentUser?.email || '';
  const displayAvatar =
    currentUser?.avatar ||
    `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(authUserId || 'rsu')}`;

  return (
    <div className="min-h-screen flex flex-col font-sans bg-light-oak">
      {/* ══════════════════════════════════════════════════════════════════════
          1. HEADER (แถบเมนูด้านบน - DARK WOOD TEXTURE เข้าชุดกับหน้าหลัก)
      ══════════════════════════════════════════════════════════════════════ */}
      <header className="bg-dark-wood sticky top-0 z-40 border-b border-[#3D2517] shadow-lg">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4 py-2.5 sm:py-3">
          {/* โลโก้ BookLoop */}
          <Link href="/" className="flex items-center gap-2 sm:gap-2.5 shrink-0 group">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-[#E58A2B] via-[#C97217] to-[#A45708] flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform border border-amber-400/30">
              <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            <div>
              <span className="text-lg sm:text-2xl font-black tracking-tight text-white leading-none block">
                Book<span className="text-[#E58A2B]">Loop</span>
              </span>
              <span className="hidden sm:block text-[10px] text-amber-200/80 font-medium tracking-wider uppercase">
                Rangsit University
              </span>
            </div>
          </Link>

          {/* เมนูขวา */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <Link
              href="/"
              className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-2 rounded-full bg-[#1D100A] hover:bg-[#2A180F] border border-[#4A2D1C] text-[#F5EDD0] hover:text-white text-xs font-bold transition-all whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#E58A2B] shrink-0" />
              <span className="hidden sm:inline">หน้าชั้นวางหนังสือ</span>
              <span className="sm:hidden">หน้าหลัก</span>
            </Link>

            <span className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#E58A2B]/20 border border-[#E58A2B]/50 text-[#F5B865] text-xs font-bold">
              <BookMarked className="w-3.5 h-3.5" />
              <span>โพสต์ของฉัน</span>
            </span>

            {isAdmin && (
              <Link
                href="/admin"
                className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-red-600 hover:bg-red-500 text-white text-xs font-bold shadow transition-all border border-red-400/40"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span className="hidden lg:inline">Admin</span>
              </Link>
            )}

            <Link
              href="/create-listing"
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-gradient-to-r from-[#E58A2B] to-[#C97217] hover:from-[#d67b1f] hover:to-[#b66512] text-white text-xs font-bold shadow-lg transition-all border border-amber-400/30"
            >
              <Plus className="w-4 h-4" />
              <span>ลงประกาศ</span>
            </Link>

            <Link
              href="/chat"
              className="p-2.5 rounded-full bg-[#1D100A] hover:bg-[#2A180F] border border-[#4A2D1C] text-stone-300 hover:text-white transition-colors relative"
              title="แชทนัดรับหนังสือ"
            >
              <MessageCircle className="w-4 h-4 text-[#E58A2B]" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-black flex items-center justify-center shadow border border-red-400">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </Link>

            {currentUser && (
              <button
                onClick={async () => {
                  await logout();
                  router.push('/');
                }}
                className="p-2.5 rounded-full bg-[#1D100A] hover:bg-red-950/80 border border-[#4A2D1C] hover:border-red-500/40 text-red-400 transition-colors"
                title="ออกจากระบบ"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ══════════════════════════════════════════════════════════════════════
          2. MAIN CONTENT
      ══════════════════════════════════════════════════════════════════════ */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Loading State */}
        {authLoading || loading ? (
          <div className="bg-white/95 rounded-3xl border border-[#DFC7A7] p-12 text-center shadow-lg space-y-3">
            <RefreshCw className="w-8 h-8 text-[#C97217] animate-spin mx-auto" />
            <p className="text-sm font-bold text-stone-800">กำลังโหลดโพสต์หนังสือของคุณจาก Supabase...</p>
            <p className="text-xs text-stone-500">โปรดรอสักครู่</p>
          </div>
        ) : !authUserId ? (
          /* Not Logged In State */
          <div className="bg-white/95 rounded-3xl border border-[#DFC7A7] p-10 sm:p-14 text-center shadow-xl max-w-lg mx-auto my-8 space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-100 border border-amber-200 flex items-center justify-center mx-auto">
              <UserIcon className="w-8 h-8 text-amber-700" />
            </div>
            <h1 className="text-xl font-black text-stone-900">กรุณาเข้าสู่ระบบเพื่อจัดการโพสต์ของฉัน</h1>
            <p className="text-xs sm:text-sm text-stone-500 leading-relaxed">
              เข้าสู่ระบบด้วยอีเมลมหาวิทยาลัยรังสิต (@rsu.ac.th) เพื่อดูประกาศหนังสือของคุณ อัปเดตสถานะส่งมอบสำเร็จ หรือลบประกาศได้ทันที
            </p>
            <div className="pt-2 flex items-center justify-center gap-3">
              <Link
                href="/login?reason=profile_required"
                className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#E58A2B] to-[#C97217] hover:from-[#d67b1f] hover:to-[#b66512] text-white text-sm font-bold shadow-md transition-all"
              >
                เข้าสู่ระบบเลย
              </Link>
              <Link
                href="/"
                className="px-5 py-2.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 text-sm font-bold transition-all"
              >
                กลับหน้าหลัก
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Profile & My Posts Banner (Wooden Signboard Theme) */}
            <div className="wooden-signboard-banner rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-2xl">
              <div className="absolute top-3.5 left-3.5 brass-rivet scale-110" />
              <div className="absolute top-3.5 right-3.5 brass-rivet scale-110" />
              <div className="absolute bottom-3.5 left-3.5 brass-rivet scale-110" />
              <div className="absolute bottom-3.5 right-3.5 brass-rivet scale-110" />

              <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                {/* User Info */}
                <div className="flex items-center gap-4 sm:gap-5">
                  <img
                    src={displayAvatar}
                    alt={displayName}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover ring-4 ring-[#E58A2B]/50 bg-[#1D100A] shadow-xl shrink-0"
                  />
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h1 className="text-xl sm:text-2xl font-black wooden-carved-text tracking-tight truncate">
                        โพสต์ของฉัน · {displayName}
                      </h1>
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#E58A2B]/20 border border-[#E58A2B]/40 text-[#F5B865]">
                        <ShieldCheck className="w-3 h-3" />
                        {isAdmin ? 'Admin' : 'สมาชิก ม.รังสิต'}
                      </span>
                    </div>
                    {displayEmail && (
                      <p className="text-xs text-[#DFC299] flex items-center gap-1.5 font-mono truncate">
                        <Mail className="w-3.5 h-3.5 text-[#E58A2B] shrink-0" />
                        <span>{displayEmail}</span>
                      </p>
                    )}
                    <p className="text-xs text-stone-300/90">
                      จัดการประกาศหนังสือเรียนของคุณ ยืนยันการส่งมอบสำเร็จ หรือแก้ไข/ลบประกาศได้ตลอดเวลา
                    </p>
                  </div>
                </div>

                {/* Quick Summary Stats */}
                <div className="grid grid-cols-3 gap-2 sm:gap-3 shrink-0 w-full lg:w-auto">
                  <div className="px-2 sm:px-4 py-2.5 sm:py-3 rounded-2xl bg-black/35 border border-[#8B5026]/70 text-center">
                    <div className="text-lg sm:text-2xl font-black text-[#F5B865]">{totalCount}</div>
                    <div className="text-[10px] sm:text-[11px] text-[#DFC299] font-semibold">โพสต์ทั้งหมด</div>
                  </div>
                  <div className="px-2 sm:px-4 py-2.5 sm:py-3 rounded-2xl bg-black/35 border border-[#8B5026]/70 text-center">
                    <div className="text-lg sm:text-2xl font-black text-amber-300">{availableCount}</div>
                    <div className="text-[10px] sm:text-[11px] text-[#DFC299] font-semibold">กำลังวางขาย</div>
                  </div>
                  <div className="px-2 sm:px-4 py-2.5 sm:py-3 rounded-2xl bg-black/35 border border-[#8B5026]/70 text-center">
                    <div className="text-lg sm:text-2xl font-black text-emerald-400">{completedCount}</div>
                    <div className="text-[10px] sm:text-[11px] text-[#DFC299] font-semibold">ส่งมอบสำเร็จ</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Toast & Error Alerts */}
            {toastMsg && (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs sm:text-sm font-bold flex items-center justify-between shadow-md animate-fadeIn">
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

            {errorMsg && (
              <div className="p-4 rounded-2xl bg-red-50 border border-red-300 text-red-700 text-xs sm:text-sm font-semibold flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-red-500 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
                <button onClick={() => setErrorMsg('')} className="text-red-500 hover:text-red-800 p-1">
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Filter & Action Toolbar */}
            <div className="bg-white/95 rounded-2xl border border-[#DFC7A7] p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  onClick={() => setStatusFilter('all')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                    statusFilter === 'all'
                      ? 'bg-[#C97217] text-white shadow-sm'
                      : 'bg-stone-100 text-stone-600 hover:bg-amber-50 hover:text-stone-900'
                  }`}
                >
                  ทั้งหมด ({totalCount})
                </button>
                <button
                  onClick={() => setStatusFilter('available')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                    statusFilter === 'available'
                      ? 'bg-[#C97217] text-white shadow-sm'
                      : 'bg-stone-100 text-stone-600 hover:bg-amber-50 hover:text-stone-900'
                  }`}
                >
                  กำลังวางบนชั้น ({availableCount})
                </button>
                <button
                  onClick={() => setStatusFilter('completed')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                    statusFilter === 'completed'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-stone-100 text-stone-600 hover:bg-emerald-50 hover:text-emerald-800'
                  }`}
                >
                  ส่งมอบสำเร็จแล้ว ({completedCount})
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => fetchMyBooks(true)}
                  disabled={syncing}
                  className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 border border-stone-200 text-stone-700 text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin text-amber-600' : ''}`} />
                  <span>รีเฟรช</span>
                </button>
                <Link
                  href="/create-listing"
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#E58A2B] to-[#C97217] hover:from-[#d67b1f] hover:to-[#b66512] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>ลงประกาศใหม่</span>
                </Link>
              </div>
            </div>

            {/* Book Cards Grid */}
            {filteredBooks.length === 0 ? (
              <div className="bg-white/95 rounded-3xl border border-[#DFC7A7] p-12 text-center shadow-sm space-y-3">
                <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center mx-auto">
                  <Sparkles className="w-8 h-8 text-amber-600" />
                </div>
                <h2 className="text-base font-bold text-stone-800">
                  {statusFilter === 'all'
                    ? 'คุณยังไม่มีประกาศหนังสือในระบบ'
                    : statusFilter === 'available'
                    ? 'ไม่มีหนังสือที่กำลังวางบนชั้นในขณะนี้'
                    : 'ยังไม่มีรายการที่ส่งมอบสำเร็จ'}
                </h2>
                <p className="text-xs text-stone-500 max-w-md mx-auto">
                  {statusFilter === 'all'
                    ? 'เริ่มต้นส่งต่อหนังสือเรียนที่ไม่ใช้แล้วให้เพื่อนๆ ใน ม.รังสิต ได้เลย!'
                    : 'ลองสลับดูแท็บสถานะอื่น หรือลงประกาศหนังสือเล่มใหม่'}
                </p>
                {statusFilter === 'all' && (
                  <div className="pt-2">
                    <Link
                      href="/create-listing"
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#E58A2B] to-[#C97217] text-white text-xs font-bold shadow-md hover:shadow-lg transition-all"
                    >
                      <Plus className="w-4 h-4" />
                      <span>ลงประกาศหนังสือเล่มแรก</span>
                    </Link>
                  </div>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredBooks.map((book) => {
                  const isDone = book.status === 'completed' || book.status === 'swapped';
                  const bookOwnerId = book.user_id || book.sellerId || '';
                  const isBookOwner = Boolean(
                    authUserId && bookOwnerId && String(bookOwnerId) === String(authUserId)
                  );
                  return (
                    <div
                      key={book.id}
                      className={`bg-white rounded-3xl border shadow-sm hover:shadow-xl transition-all overflow-hidden flex flex-col justify-between ${
                        isDone ? 'border-emerald-200 bg-emerald-50/20' : 'border-[#DFC7A7]'
                      }`}
                    >
                      {/* Top Content */}
                      <div className="p-4 sm:p-5 flex gap-4">
                        {/* Cover */}
                        <Link
                          href={`/books/${book.id}`}
                          className="relative w-24 h-32 rounded-xl overflow-hidden bg-stone-100 border border-stone-200 shadow-md shrink-0 group"
                        >
                          <img
                            src={book.imageUrl}
                            alt={book.title}
                            onError={(e) => {
                              const img = e.currentTarget;
                              if (!img.dataset.fallbackApplied) {
                                img.dataset.fallbackApplied = 'true';
                                img.src = generateCoverSvgUri(book.courseCode || 'RSU101');
                              }
                            }}
                            className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${
                              isDone ? 'opacity-80 grayscale-[20%]' : ''
                            }`}
                          />
                          {/* Type Tag */}
                          <div className="absolute top-1.5 left-1.5">
                            {book.type === 'free' ? (
                              <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-emerald-600 text-white shadow">
                                แจกฟรี
                              </span>
                            ) : book.type === 'swap' ? (
                              <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-blue-600 text-white shadow">
                                แลกเปลี่ยน
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-[#E58A2B] text-white shadow">
                                ฿{book.price}
                              </span>
                            )}
                          </div>
                        </Link>

                        {/* Details */}
                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            {/* Status Pill */}
                            <div className="mb-1.5">
                              {isDone ? (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                  <span>ส่งมอบสำเร็จแล้ว</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                                  <span className="w-1.5 h-1.5 rounded-full bg-amber-600 animate-pulse" />
                                  <span>กำลังวางบนชั้น (พร้อมส่งต่อ)</span>
                                </span>
                              )}
                            </div>

                            <Link
                              href={`/books/${book.id}`}
                              className="text-sm font-black text-stone-900 hover:text-[#C97217] line-clamp-2 leading-snug transition-colors"
                            >
                              {book.title}
                            </Link>
                            <p className="text-xs text-stone-500 truncate mt-1">
                              ผู้แต่ง: {book.author}
                            </p>
                          </div>

                          <div className="mt-2 flex items-center gap-2 flex-wrap text-[11px] font-semibold">
                            {book.type === 'sale' && (
                              <span className="inline-flex items-center gap-1 text-amber-800 bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-200">
                                <Tag className="w-3 h-3" />
                                ฿{book.price}
                              </span>
                            )}
                            {book.type === 'swap' && (
                              <span className="inline-flex items-center gap-1 text-blue-700 bg-blue-50 px-2 py-0.5 rounded-lg border border-blue-200">
                                <Repeat className="w-3 h-3" />
                                แลกเปลี่ยน
                              </span>
                            )}
                            {book.type === 'free' && (
                              <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200">
                                <Gift className="w-3 h-3" />
                                แจกฟรี
                              </span>
                            )}
                            <Link
                              href={`/books/${book.id}`}
                              className="inline-flex items-center gap-1 text-stone-500 hover:text-stone-900 ml-auto"
                            >
                              <span>ดูโพสต์</span>
                              <ExternalLink className="w-3 h-3" />
                            </Link>
                          </div>
                        </div>
                      </div>

                      {/* Owner Action Buttons Footer */}
                      <div className="px-4 py-3 bg-[#FAF6F0] border-t border-stone-200/80 space-y-2">
                        {isDone ? (
                          <div className="w-full py-2 px-3 rounded-xl bg-emerald-100/80 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center justify-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            <span>ส่งมอบสำเร็จแล้ว</span>
                          </div>
                        ) : isBookOwner ? (
                          <button
                            type="button"
                            onClick={() => setBookToComplete(book)}
                            disabled={completingId === book.id}
                            className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>
                              {completingId === book.id ? 'กำลังบันทึก...' : 'ยืนยันการส่งมอบสำเร็จ'}
                            </span>
                          </button>
                        ) : (
                          <div className="w-full py-2 px-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold flex items-center justify-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-amber-500" />
                            <span>พร้อมส่งต่อ</span>
                          </div>
                        )}

                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(book)}
                            className="py-1.5 px-3 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-xs font-bold transition-colors flex items-center justify-center gap-1"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>แก้ไขข้อมูล</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setBookToDelete(book)}
                            disabled={deletingId === book.id}
                            className="py-1.5 px-3 rounded-xl bg-red-50 hover:bg-red-600 border border-red-200 text-red-600 hover:text-white text-xs font-bold transition-all flex items-center justify-center gap-1 disabled:opacity-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>ลบประกาศ</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>

      {/* ══════════════════════════════════════════════════════════════════════
          MODAL 1: ยืนยันส่งมอบสำเร็จ (Confirm Complete)
      ══════════════════════════════════════════════════════════════════════ */}
      {bookToComplete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          onClick={() => setBookToComplete(null)}
        >
          <div
            className="bg-white border border-stone-200 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-2xl bg-emerald-100 border border-emerald-200 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <h3 className="text-base font-black text-stone-900">ยืนยันส่งมอบหนังสือสำเร็จ?</h3>
                <p className="text-xs text-stone-600 mt-1 leading-relaxed">
                  คุณต้องการยืนยันว่าได้ส่งมอบ/แลกเปลี่ยนหนังสือ{' '}
                  <strong className="text-stone-900">&ldquo;{bookToComplete.title}&rdquo;</strong>{' '}
                  เรียบร้อยแล้วใช่หรือไม่? สถานะจะถูกอัปเดตเป็น <code className="px-1 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold">completed</code> บน Supabase และนำออกจากชั้นวางหน้าหลัก
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setBookToComplete(null)}
                className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-colors"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleConfirmComplete}
                disabled={completingId === bookToComplete.id}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md flex items-center gap-1.5 disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{completingId === bookToComplete.id ? 'กำลังบันทึก...' : 'ยืนยันส่งมอบสำเร็จ'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          MODAL 2: ยืนยันลบประกาศ (Confirm Delete)
      ══════════════════════════════════════════════════════════════════════ */}
      {bookToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          onClick={() => setBookToDelete(null)}
        >
          <div
            className="bg-white border border-stone-200 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-2xl bg-red-100 border border-red-200 flex items-center justify-center shrink-0">
                <Trash2 className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h3 className="text-base font-black text-stone-900">ยืนยันการลบประกาศ?</h3>
                <p className="text-xs text-stone-600 mt-1 leading-relaxed">
                  คุณแน่ใจหรือไม่ว่าต้องการลบประกาศหนังสือ{' '}
                  <strong className="text-stone-900">&ldquo;{bookToDelete.title}&rdquo;</strong>{' '}
                  ออกจากตาราง <code className="px-1 py-0.5 rounded bg-stone-100 text-stone-700">books</code>? การดำเนินการนี้ไม่สามารถย้อนกลับได้
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setBookToDelete(null)}
                className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-colors"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deletingId === bookToDelete.id}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-md flex items-center gap-1.5 disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4" />
                <span>{deletingId === bookToDelete.id ? 'กำลังลบ...' : 'ยืนยันลบประกาศ'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          MODAL 3: แก้ไขข้อมูลประกาศหนังสือ (Quick Edit)
      ══════════════════════════════════════════════════════════════════════ */}
      {editingBook && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          onClick={() => setEditingBook(null)}
        >
          <div
            className="bg-white border border-stone-200 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <div className="flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-[#C97217]" />
                <h3 className="text-sm font-black text-stone-900">แก้ไขข้อมูลประกาศหนังสือ</h3>
              </div>
              <button
                onClick={() => setEditingBook(null)}
                className="p-1 rounded-lg text-stone-400 hover:text-stone-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-stone-700 mb-1">ชื่อหนังสือ</label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-stone-900 focus:outline-none focus:border-[#E58A2B] focus:bg-white"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">ผู้แต่ง</label>
                <input
                  type="text"
                  value={editAuthor}
                  onChange={(e) => setEditAuthor(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-stone-900 focus:outline-none focus:border-[#E58A2B] focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">ประเภทดีล</label>
                  <select
                    value={editType}
                    onChange={(e: any) => setEditType(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-stone-900 focus:outline-none focus:border-[#E58A2B] focus:bg-white"
                  >
                    <option value="sale">ซื้อขาย (Sale)</option>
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
                    min={0}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-300 text-stone-900 disabled:opacity-40 focus:outline-none focus:border-[#E58A2B] focus:bg-white"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingBook(null)}
                  className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="px-4 py-2 rounded-xl bg-[#C97217] hover:bg-[#b06212] text-white font-bold flex items-center gap-1.5 shadow-md disabled:opacity-50"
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
