'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/lib/authContext';
import { Book, User } from '@/lib/types';
import { INITIAL_USERS } from '@/lib/mockData';
import {
  User as UserIcon,
  ShieldCheck,
  Star,
  BookOpen,
  PlusCircle,
  Repeat,
  DollarSign,
  Trash2,
  CheckCircle,
  LogOut,
  Mail,
  GraduationCap,
  ShieldAlert,
  Award,
  Sparkles,
  Settings,
  SlidersHorizontal,
  BookmarkCheck
} from 'lucide-react';

export default function ProfilePage() {
  const { currentUser, switchUser } = useAuth();
  const [allBooks, setAllBooks] = useState<Book[]>([]);
  const [myBooks, setMyBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBooks = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/books');
      const data = await res.json();
      if (data.success) {
        setAllBooks(data.books);
        if (currentUser) {
          setMyBooks(data.books.filter((b: Book) => b.sellerId === currentUser.id));
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, [currentUser]);

  const handleDeleteBook = async (bookId: string) => {
    if (!confirm('คุณต้องการลบประกาศนี้ใช่หรือไม่?')) return;
    try {
      const res = await fetch(`/api/books/${bookId}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setMyBooks((prev) => prev.filter((b) => b.id !== bookId));
        setAllBooks((prev) => prev.filter((b) => b.id !== bookId));
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#080d0b] text-white flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-4 text-center">
          <UserIcon className="w-16 h-16 text-slate-600 mb-3" />
          <h1 className="text-xl font-bold">ยังไม่ได้เข้าสู่ระบบ</h1>
          <p className="text-xs text-slate-400 mt-1">กรุณาเข้าสู่ระบบด้วยอีเมลสถาบันการศึกษา</p>
          <Link
            href="/login"
            className="mt-4 px-4 py-2 bg-emerald-500 text-slate-950 font-bold rounded-xl text-xs shadow-glow-sm"
          >
            เข้าสู่ระบบ
          </Link>
        </div>
      </div>
    );
  }

  const isAdmin = currentUser.role === 'admin';
  const isFaculty = currentUser.role === 'faculty';

  return (
    <div className="min-h-screen bg-[#080d0b] text-slate-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
        {/* Profile Card Header */}
        <div className="bg-[#101713] rounded-3xl border border-emerald-900/60 p-6 sm:p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 relative z-10">
            <div className="flex items-center gap-5">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-20 h-20 rounded-2xl object-cover ring-4 ring-emerald-500/40 shadow-glow-sm"
              />
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-black text-white">{currentUser.name}</h1>
                  <span className={`flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                    isAdmin
                      ? 'bg-rose-950 text-rose-300 border-rose-800'
                      : isFaculty
                      ? 'bg-amber-950 text-amber-300 border-amber-800'
                      : 'bg-emerald-950 text-emerald-400 border-emerald-800/80'
                  }`}>
                    {isAdmin && <ShieldAlert className="w-3.5 h-3.5" />}
                    {isFaculty && <GraduationCap className="w-3.5 h-3.5" />}
                    {!isAdmin && !isFaculty && <ShieldCheck className="w-3.5 h-3.5" />}
                    <span>{currentUser.roleTitle || 'นักศึกษา'}</span>
                  </span>
                </div>
                <p className="text-xs text-emerald-400 font-mono font-bold">
                  รหัสประจำตัว: {currentUser.studentId}
                </p>
                <p className="text-xs text-slate-400">
                  {currentUser.faculty} • {currentUser.campus}
                </p>
                <div className="flex items-center gap-2 text-[11px] text-slate-500 font-mono pt-1">
                  <Mail className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{currentUser.email}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/create-listing"
                className="flex items-center gap-1.5 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold rounded-xl shadow-glow-sm transition-all"
              >
                <PlusCircle className="w-4 h-4" />
                <span>ลงประกาศใหม่</span>
              </Link>

              <Link
                href="/logout"
                className="flex items-center gap-1.5 px-3 py-2.5 bg-[#17221c] hover:bg-[#1e2d25] text-rose-400 text-xs font-semibold rounded-xl border border-rose-900/40 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>ออกจากระบบ</span>
              </Link>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-emerald-950/80">
            <div className="p-3 bg-[#0a0f0d] rounded-2xl border border-emerald-900/40 text-center">
              <div className="text-2xl font-black text-emerald-400">{myBooks.length}</div>
              <div className="text-[11px] text-slate-400 mt-0.5">หนังสือที่ลงประกาศ</div>
            </div>
            <div className="p-3 bg-[#0a0f0d] rounded-2xl border border-emerald-900/40 text-center">
              <div className="text-2xl font-black text-amber-400">5.0 ★</div>
              <div className="text-[11px] text-slate-400 mt-0.5">คะแนนความน่าเชื่อถือ</div>
            </div>
            <div className="p-3 bg-[#0a0f0d] rounded-2xl border border-emerald-900/40 text-center">
              <div className="text-2xl font-black text-blue-400">1 รายการ</div>
              <div className="text-[11px] text-slate-400 mt-0.5">กำลังแลกเปลี่ยน (Swap)</div>
            </div>
            <div className="p-3 bg-[#0a0f0d] rounded-2xl border border-emerald-900/40 text-center">
              <div className="text-2xl font-black text-emerald-400">
                {isAdmin ? 'ศูนย์กลาง' : isFaculty ? 'อาจารย์' : '~฿1,400'}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {isAdmin ? 'ระดับสิทธิ์สูงสุด' : isFaculty ? 'ผู้แนะนำตำรา' : 'ประหยัดค่าตำราสะสม'}
              </div>
            </div>
          </div>
        </div>

        {/* ROLE PRIVILEGE PANEL (Admin / Faculty / Student Tools) */}
        {isAdmin && (
          <div className="p-6 bg-[#130f12] rounded-3xl border border-rose-900/60 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-rose-400" />
                <h2 className="text-sm sm:text-base font-bold text-white">
                  แผงควบคุมผู้ดูแลระบบกลาง (Admin Moderation Panel)
                </h2>
              </div>
              <span className="text-[10px] font-mono font-bold bg-rose-950 text-rose-300 border border-rose-800 px-2 py-0.5 rounded-full">
                ADMIN ACCESS
              </span>
            </div>
            <p className="text-xs text-slate-400">
              สิทธิ์พิเศษสำหรับผู้ดูแลระบบ: ตรวจสอบประกาศทั้งหมดในมหาวิทยาลัย จัดการความปลอดภัย และระงับรายการที่ไม่เหมาะสม
            </p>

            <div className="bg-[#0a0d0b] rounded-2xl border border-rose-950 p-4 space-y-3">
              <div className="text-xs font-bold text-slate-300">
                รายการประกาศทั้งหมดในระบบ ({allBooks.length} รายการ):
              </div>
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {allBooks.map((b) => (
                  <div key={b.id} className="p-2.5 bg-[#121815] rounded-xl flex items-center justify-between text-xs">
                    <div className="min-w-0">
                      <div className="font-bold text-white truncate">{b.title}</div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        {b.courseCode} • ผู้ลง: {b.sellerId} • สถานะ: {b.status}
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteBook(b.id)}
                      className="px-2.5 py-1 text-[11px] bg-rose-950 text-rose-300 hover:bg-rose-900 rounded-lg border border-rose-800 transition-colors"
                    >
                      ระงับประกาศ
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {isFaculty && (
          <div className="p-6 bg-[#14120e] rounded-3xl border border-amber-900/60 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-amber-400" />
                <h2 className="text-sm sm:text-base font-bold text-white">
                  แผงควบคุมอาจารย์และเจ้าหน้าที่หอสมุด (Faculty & Library Tools)
                </h2>
              </div>
              <span className="text-[10px] font-mono font-bold bg-amber-950 text-amber-300 border border-amber-800 px-2 py-0.5 rounded-full">
                FACULTY ACCESS
              </span>
            </div>
            <p className="text-xs text-slate-400">
              สิทธิ์พิเศษสำหรับอาจารย์: แนะนำตำราเรียนประจำหลักสูตร ติดหมุดหนังสือบังคับ และบริจาคหนังสือหอสมุดให้นักศึกษาฟรี
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 bg-[#0a0f0d] rounded-2xl border border-amber-950 space-y-1">
                <div className="font-bold text-amber-300 flex items-center gap-1.5">
                  <BookmarkCheck className="w-4 h-4" />
                  <span>ตำราแนะนำประจำรายวิชา</span>
                </div>
                <p className="text-slate-400 text-[11px]">
                  ติดป้ายรับรอง &quot;อาจารย์แนะนำ&quot; ในวิชา DIT205, DIT204, ENG210 เพื่อให้นักศึกษามั่นใจในเนื้อหา
                </p>
              </div>
              <div className="p-3.5 bg-[#0a0f0d] rounded-2xl border border-amber-950 space-y-1">
                <div className="font-bold text-amber-300 flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4" />
                  <span>ส่งต่อตำราเรียนหอสมุด</span>
                </div>
                <p className="text-slate-400 text-[11px]">
                  นำตำราเรียนฉบับเกินหรือหนังสือวิชาการที่ปลดระวางมาแจกฟรี ฿0 ให้แก่นักศึกษาที่ขาดแคลน
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Demo Switcher for Role Verification */}
        <div className="p-5 bg-[#101713] rounded-3xl border border-emerald-900/60 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-emerald-400" />
              <span>สลับกลุ่มสิทธิ์การเข้าถึง (สลับบทบาททดสอบทันที)</span>
            </h2>
            <Link href="/login" className="text-xs text-emerald-400 hover:underline">
              ดูหน้าล็อกอินสิทธิ์ ➜
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
            {INITIAL_USERS.map((u) => {
              const active = u.id === currentUser.id;
              return (
                <button
                  key={u.id}
                  onClick={() => switchUser(u.id)}
                  className={`p-3 rounded-2xl border text-left flex items-center gap-2.5 transition-all ${
                    active
                      ? 'bg-emerald-950/80 border-emerald-400 shadow-glow-sm'
                      : 'bg-[#0a0f0d] border-emerald-950 hover:border-emerald-800'
                  }`}
                >
                  <img src={u.avatar} alt={u.name} className="w-8 h-8 rounded-full object-cover" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">{u.name}</div>
                    <div className="text-[10px] text-emerald-400 font-mono truncate">
                      {u.role === 'admin' ? '🛡️ Admin' : u.role === 'faculty' ? '📚 อาจารย์' : '🎓 นักศึกษา'}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* My Listed Books */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-emerald-400" />
              <span>รายการหนังสือของคุณที่ลงประกาศ ({myBooks.length})</span>
            </h2>
            <Link
              href="/create-listing"
              className="text-xs font-semibold text-emerald-400 hover:underline"
            >
              + ลงประกาศเพิ่ม
            </Link>
          </div>

          {myBooks.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {myBooks.map((b) => (
                <div
                  key={b.id}
                  className="p-4 bg-[#101713] rounded-2xl border border-emerald-900/40 hover:border-emerald-800 flex items-center justify-between gap-4"
                >
                  <Link href={`/books/${b.id}`} className="flex items-center gap-3 min-w-0 flex-1">
                    <img
                      src={b.imageUrl}
                      alt={b.title}
                      className="w-12 h-16 rounded-xl object-cover shadow-xs flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">{b.title}</div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        {b.courseCode} • {b.type === 'free' ? 'แจกฟรี' : b.type === 'swap' ? 'แลกเปลี่ยน' : `฿${b.price}`}
                      </div>
                      <span className="text-[10px] font-bold text-emerald-400 mt-1 block">
                        ● {b.status === 'available' ? 'กำลังเปิดรับ' : 'นัดรับแล้ว'}
                      </span>
                    </div>
                  </Link>

                  <button
                    onClick={() => handleDeleteBook(b.id)}
                    className="p-2 text-rose-400 hover:bg-rose-950/50 rounded-xl transition-colors"
                    title="ลบประกาศ"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 bg-[#101713] rounded-3xl border border-emerald-900/40 text-center space-y-2">
              <BookOpen className="w-10 h-10 text-slate-600 mx-auto" />
              <p className="text-xs text-slate-400">คุณยังไม่มีรายการหนังสือที่ลงประกาศ</p>
              <Link
                href="/create-listing"
                className="inline-block mt-2 px-4 py-2 bg-emerald-500 text-slate-950 font-bold rounded-xl text-xs"
              >
                ลงประกาศหนังสือเล่มแรก
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
