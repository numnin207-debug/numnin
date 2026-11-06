'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { BookOpen, LogIn, ArrowRight, ShieldCheck, Repeat, Sparkles } from 'lucide-react';
import { useAuth } from '@/lib/authContext';

export default function LogoutPage() {
  const { logout } = useAuth();

  useEffect(() => {
    logout();
  }, []);

  return (
    <div className="min-h-screen bg-[#070b09] text-slate-100 flex flex-col justify-center items-center p-4 sm:p-6 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Book-Themed Closing Book Card */}
      <div className="w-full max-w-md bg-[#101713] rounded-3xl book-shadow border border-emerald-900/60 p-8 sm:p-10 text-center relative z-10 space-y-6">
        {/* Book Ribbon */}
        <div className="book-ribbon" />

        {/* Closed Book Icon */}
        <div className="w-16 h-16 rounded-3xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mx-auto shadow-glow-sm">
          <BookOpen className="w-8 h-8" />
        </div>

        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 font-bold bg-emerald-950 px-2 py-0.5 rounded-full border border-emerald-800/60">
            Session Closed • ปิดการใช้งาน
          </span>
          <h1 className="text-2xl font-extrabold text-white mt-2">
            ออกจากระบบเรียบร้อย
          </h1>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
            หนังสือ BookLoop ของคุณถูกพับเก็บและบันทึกข้อมูลอย่างปลอดภัยในระบบ
          </p>
        </div>

        {/* Bookmark Message */}
        <div className="p-4 rounded-2xl bg-[#090f0c] border border-emerald-900/40 text-xs text-slate-300 italic">
          &ldquo;ความรู้และมิตรภาพที่ได้แบ่งปัน จะยังคงอยู่ในตลาดย่อย BookLoop เสมอ ขอบคุณที่ร่วมส่งต่อทรัพยากรการศึกษา&rdquo;
        </div>

        {/* Action Buttons */}
        <div className="space-y-2.5 pt-2">
          <Link
            href="/login"
            className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-3 px-4 rounded-xl shadow-glow-sm hover:shadow-glow-green transition-all flex items-center justify-center gap-2 text-xs sm:text-sm"
          >
            <LogIn className="w-4 h-4" />
            <span>เปิดหนังสือเข้าสู่ระบบอีกครั้ง (Login)</span>
          </Link>

          <Link
            href="/"
            className="w-full bg-[#151f1a] hover:bg-[#1a2821] text-slate-300 hover:text-white font-semibold py-3 px-4 rounded-xl border border-emerald-900/50 transition-colors flex items-center justify-center gap-2 text-xs"
          >
            <span>เรียกดูหนังสือในฐานะบุคคลทั่วไป (Guest)</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
