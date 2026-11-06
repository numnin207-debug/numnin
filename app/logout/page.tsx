'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { BookOpen, LogIn, ArrowRight, ShieldCheck, Repeat, Sparkles, CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/lib/authContext';

export default function LogoutPage() {
  const { logout } = useAuth();

  useEffect(() => {
    logout();
  }, []);

  return (
    <div className="min-h-screen bg-[#060907] text-slate-100 flex flex-col justify-center items-center p-4 sm:p-6 lg:p-10 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Top return link */}
      <div className="w-full max-w-lg flex items-center justify-between mb-4 z-10">
        <Link
          href="/"
          className="flex items-center gap-2 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
        >
          <ArrowRight className="w-3.5 h-3.5 rotate-180" />
          <span>กลับสู่หน้าร้านหนังสือ</span>
        </Link>
        <span className="text-[11px] font-mono text-slate-500">
          Book Cover Edition • Back Cover
        </span>
      </div>

      {/* AUTHENTIC HARDCOVER BOOK BACK COVER DESIGN (ปกหลังหนังสือ / ปิดเล่ม) */}
      <div className="w-full max-w-lg book-cover rounded-[32px] border-4 border-[#1b2b21] p-6 sm:p-10 text-center relative z-10 space-y-6 overflow-hidden">
        {/* Ribbon bookmark */}
        <div className="book-ribbon" />

        {/* Gold Border Frame */}
        <div className="absolute inset-3 sm:inset-5 rounded-[24px] book-gold-border pointer-events-none" />

        <div className="relative z-10 space-y-5 pt-2">
          {/* Closed Book Emblem */}
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border-2 border-emerald-500/40 flex items-center justify-center text-emerald-400 mx-auto shadow-glow-sm">
            <BookOpen className="w-8 h-8" />
          </div>

          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 font-bold bg-emerald-950 px-3 py-1 rounded-full border border-emerald-800">
              BOOK COVER CLOSED • จบภาคการใช้งาน
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-white mt-2 font-serif">
              ปิดเล่มและออกจากระบบเรียบร้อย
            </h1>
            <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
              เซสชันการใช้งานของคุณถูกบันทึกและพับเก็บลงในคลังหนังสือ BookLoop อย่างปลอดภัย
            </p>
          </div>

          {/* Bookplate Quotation Box on Back Cover */}
          <div className="p-4 rounded-2xl bg-[#090f0c] border border-emerald-900/60 text-xs text-slate-300 italic leading-relaxed">
            &ldquo;ความรู้และตำราที่ส่งต่อ คือปัญญาที่หมุนเวียนอย่างไม่รู้จบ ขอบคุณที่เป็นส่วนหนึ่งของสังคมแห่งการแบ่งปันในรั้วมหาวิทยาลัย&rdquo;
          </div>

          {/* Action Buttons */}
          <div className="space-y-2.5 pt-2">
            <Link
              href="/login"
              className="w-full bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black py-3 px-4 rounded-xl shadow-glow-sm hover:shadow-glow-green transition-all flex items-center justify-center gap-2 text-xs sm:text-sm"
            >
              <LogIn className="w-4 h-4" />
              <span>เปิดปกหนังสือเข้าสู่ระบบอีกครั้ง (เลือกกลุ่มสิทธิ์)</span>
            </Link>

            <Link
              href="/"
              className="w-full bg-[#121a15] hover:bg-[#18231d] text-slate-300 hover:text-white font-semibold py-3 px-4 rounded-xl border border-emerald-900/60 transition-colors flex items-center justify-center gap-2 text-xs"
            >
              <span>เรียกดูตลาดย่อยในฐานะบุคคลทั่วไป (Guest)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Barcode Mockup */}
          <div className="pt-2 flex flex-col items-center justify-center text-[10px] text-slate-500 font-mono">
            <div className="flex gap-0.5 h-8 items-center opacity-70">
              <span className="w-0.5 h-full bg-slate-400"></span>
              <span className="w-1 h-full bg-slate-400"></span>
              <span className="w-0.5 h-full bg-slate-400"></span>
              <span className="w-1.5 h-full bg-slate-400"></span>
              <span className="w-0.5 h-full bg-slate-400"></span>
              <span className="w-1 h-full bg-slate-400"></span>
              <span className="w-2 h-full bg-slate-400"></span>
              <span className="w-0.5 h-full bg-slate-400"></span>
              <span className="w-1 h-full bg-slate-400"></span>
              <span className="w-1.5 h-full bg-slate-400"></span>
              <span className="w-0.5 h-full bg-slate-400"></span>
              <span className="w-1 h-full bg-slate-400"></span>
              <span className="w-2 h-full bg-slate-400"></span>
            </div>
            <span className="mt-1">978-616-BOOKLOOP-2026</span>
          </div>
        </div>
      </div>
    </div>
  );
}
