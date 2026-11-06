'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  BookOpen,
  Mail,
  KeyRound,
  ShieldCheck,
  CheckCircle,
  ArrowRight,
  Sparkles,
  Repeat,
  GraduationCap,
  Users
} from 'lucide-react';
import { useAuth } from '@/lib/authContext';
import { INITIAL_USERS } from '@/lib/mockData';

export default function LoginPage() {
  const router = useRouter();
  const { login, switchUser } = useAuth();
  const [email, setEmail] = useState('nithicha.p68@rsu.ac.th');
  const [otpSent, setOtpSent] = useState(false);
  const [simulatedOtp, setSimulatedOtp] = useState('');
  const [inputOtp, setInputOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeMode, setActiveMode] = useState<'otp' | 'demo'>('otp');

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'request-otp', email }),
      });
      const data = await res.json();
      if (!data.success) {
        setError(data.error || 'กรุณาใช้อีเมลสถาบันการศึกษา (@rsu.ac.th, @*.ac.th)');
      } else {
        setSimulatedOtp(data.otp);
        setInputOtp(data.otp); // autofill for convenient demo
        setOtpSent(true);
      }
    } catch (err: any) {
      setError(err.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อ');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyAndLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inputOtp !== simulatedOtp) {
      setError('รหัส OTP ไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง');
      return;
    }

    setLoading(true);
    const result = await login(email);
    setLoading(false);

    if (result.success) {
      router.push('/');
    } else {
      setError(result.error || 'เข้าสู่ระบบไม่สำเร็จ');
    }
  };

  const handleQuickDemoLogin = (userId: string) => {
    switchUser(userId);
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-[#070b09] text-slate-100 flex flex-col justify-center items-center p-4 sm:p-6 lg:p-10 relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Bar Return Link */}
      <div className="w-full max-w-4xl flex items-center justify-between mb-4 z-10">
        <Link
          href="/"
          className="flex items-center gap-2 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
        >
          <ArrowRight className="w-3.5 h-3.5 rotate-180" />
          <span>กลับสู่หน้าร้านหนังสือ BookLoop</span>
        </Link>
        <span className="text-[11px] font-mono text-slate-500">
          Book-Themed Authentication Experience
        </span>
      </div>

      {/* Realistic 3D Open Book Container */}
      <div className="w-full max-w-4xl bg-[#101713] rounded-3xl book-shadow border border-emerald-900/60 overflow-hidden relative z-10 flex flex-col md:flex-row">
        {/* Book Ribbon Hanging from Top */}
        <div className="book-ribbon hidden md:block" />

        {/* LEFT PAGE OF THE BOOK (Branding, Quotes, Library Details) */}
        <div className="w-full md:w-1/2 p-6 sm:p-10 bg-[#0d1410] border-b md:border-b-0 md:border-r border-emerald-950/80 flex flex-col justify-between relative book-page-lines">
          {/* Top page decoration */}
          <div>
            <div className="flex items-center justify-between mb-6 pb-3 border-b border-emerald-950/80">
              <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 font-bold">
                BookLoop • Campus Registry
              </span>
              <span className="text-[10px] font-mono text-slate-500">Page 01</span>
            </div>

            <div className="flex items-center gap-3 mb-5">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-glow-sm">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-white">
                  บทที่ ๑ : <span className="text-emerald-400">เข้าสู่ระบบ</span>
                </h1>
                <p className="text-xs text-slate-400">Chapter I: Student Identification</p>
              </div>
            </div>

            {/* University Quote Box styled like old textbook intro */}
            <div className="my-6 p-4 rounded-2xl bg-[#090f0c] border border-emerald-900/40 relative">
              <div className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider mb-1">
                คำนิยมและวัตถุประสงค์
              </div>
              <p className="text-xs text-slate-300 italic leading-relaxed">
                &ldquo;การส่งต่อหนังสือเรียนมือสอง ไม่เพียงแต่ช่วยลดภาระค่าใช้จ่ายทางการศึกษาลงได้ถึง 30–70% แต่ยังเป็นสะพานเชื่อมมิตรภาพและภูมิปัญญาภายในรั้วมหาวิทยาลัย&rdquo;
              </p>
              <div className="mt-2 text-[10px] text-right font-medium text-emerald-500">
                — โครงการพัฒนาระบบ BookLoop (DIT204/DIT205)
              </div>
            </div>

            {/* Library Stamp Box */}
            <div className="p-3.5 rounded-xl border border-dashed border-emerald-800/60 bg-emerald-950/20 text-center">
              <div className="text-[11px] font-bold text-emerald-300 flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>ตราประทับยืนยันสิทธิ์นักศึกษา</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-1">
                จำกัดเฉพาะสมาชิกที่มีอีเมลสถาบัน (@rsu.ac.th / @*.ac.th) เพื่อความปลอดภัยสูงสุด
              </p>
            </div>
          </div>

          {/* Bottom of left page: link to Register */}
          <div className="pt-6 mt-6 border-t border-emerald-950/80 flex items-center justify-between text-xs">
            <span className="text-slate-400">ยังไม่มีบัญชีนักศึกษา?</span>
            <Link
              href="/register"
              className="text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1 group"
            >
              <span>เปิดหน้าลงทะเบียน (Chapter II)</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>

        {/* MIDDLE BOOK SPINE DIVIDER */}
        <div className="hidden md:block w-3 book-spine-divider flex-shrink-0" />

        {/* RIGHT PAGE OF THE BOOK (Form & Interactive inputs) */}
        <div className="w-full md:w-1/2 p-6 sm:p-10 bg-[#121915] flex flex-col justify-between relative book-page-lines">
          <div>
            {/* Top Page Header */}
            <div className="flex items-center justify-between mb-6 pb-3 border-b border-emerald-950/80">
              <span className="text-[10px] font-mono text-slate-500">Sec 1.2 — Verification Form</span>
              <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 font-bold">
                Page 02
              </span>
            </div>

            {/* Mode Switcher Pills */}
            <div className="flex bg-[#0a0f0d] p-1 rounded-2xl mb-6 border border-emerald-900/40 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setActiveMode('otp')}
                className={`flex-1 py-2 rounded-xl transition-all ${
                  activeMode === 'otp'
                    ? 'bg-emerald-500 text-slate-950 font-bold shadow-glow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                อีเมลสถาบัน & OTP
              </button>
              <button
                type="button"
                onClick={() => setActiveMode('demo')}
                className={`flex-1 py-2 rounded-xl transition-all ${
                  activeMode === 'demo'
                    ? 'bg-emerald-500 text-slate-950 font-bold shadow-glow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                เลือกบัญชีทดสอบ (Demo)
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-rose-950/50 border border-rose-800 text-xs text-rose-300 flex items-center gap-2">
                <span>⚠️ {error}</span>
              </div>
            )}

            {activeMode === 'otp' ? (
              <div>
                {!otpSent ? (
                  <form onSubmit={handleRequestOtp} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">
                        อีเมลนักศึกษา / สถาบันการศึกษา *
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-emerald-400 absolute left-3.5 top-3.5 pointer-events-none" />
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                          placeholder="เช่น nithicha.p68@rsu.ac.th"
                          className="w-full bg-[#0a0f0d] text-white text-xs sm:text-sm pl-10 pr-4 py-3 rounded-xl border border-emerald-900/60 focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 transition-all font-mono"
                        />
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1">
                        รองรับโดเมน @rsu.ac.th, @*.ac.th, @*.edu
                      </p>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-3 px-4 rounded-xl shadow-glow-sm hover:shadow-glow-green transition-all flex items-center justify-center gap-2 text-xs sm:text-sm disabled:opacity-50"
                    >
                      <KeyRound className="w-4 h-4" />
                      <span>{loading ? 'กำลังส่งรหัส...' : 'ขอรหัส OTP เข้าสู่ระบบ'}</span>
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyAndLogin} className="space-y-4">
                    {/* Simulated OTP Notification Banner */}
                    <div className="p-4 bg-emerald-950/40 rounded-2xl border border-emerald-800/80 text-center space-y-1">
                      <span className="text-[11px] text-emerald-300 font-medium">
                        รหัส OTP จำลองถูกส่งไปยัง <strong>{email}</strong>
                      </span>
                      <div className="text-2xl font-mono font-black text-emerald-400 tracking-[0.3em] my-1">
                        {simulatedOtp}
                      </div>
                      <span className="text-[10px] text-emerald-500 block">
                        (โหมดโครงงาน DIT204/205: เติมรหัสอัตโนมัติพร้อมทดสอบ)
                      </span>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">
                        กรอกรหัส OTP 6 หลัก
                      </label>
                      <input
                        type="text"
                        value={inputOtp}
                        onChange={(e) => setInputOtp(e.target.value)}
                        required
                        maxLength={6}
                        className="w-full text-center text-xl font-mono font-bold tracking-widest bg-[#0a0f0d] text-emerald-300 py-3 rounded-xl border border-emerald-900/60 focus:outline-none focus:border-emerald-400"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-3 rounded-xl shadow-glow-sm hover:shadow-glow-green transition-all flex items-center justify-center gap-2 text-xs sm:text-sm"
                    >
                      <CheckCircle className="w-4 h-4" />
                      <span>ยืนยันรหัส OTP และเปิดระบบ BookLoop</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setOtpSent(false)}
                      className="w-full text-center text-xs text-slate-400 hover:text-emerald-300 py-1"
                    >
                      ← เปลี่ยนอีเมลนักศึกษา
                    </button>
                  </form>
                )}
              </div>
            ) : (
              /* Demo User Selector */
              <div className="space-y-2.5">
                <p className="text-xs text-slate-400 mb-3">
                  สลับบทบาทนักศึกษาทันทีเพื่อทดสอบการใช้งานและระบบแชต:
                </p>
                {INITIAL_USERS.map((user) => (
                  <div
                    key={user.id}
                    onClick={() => handleQuickDemoLogin(user.id)}
                    className="p-3 bg-[#0a0f0d] rounded-2xl border border-emerald-900/40 hover:border-emerald-500 hover:bg-emerald-950/40 cursor-pointer transition-all flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className="w-10 h-10 rounded-xl object-cover ring-1 ring-emerald-500/50"
                      />
                      <div>
                        <div className="text-xs font-bold text-white group-hover:text-emerald-300 transition-colors">
                          {user.name}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {user.studentId} • {user.faculty}
                        </div>
                        <div className="text-[10px] text-emerald-400 font-mono">{user.email}</div>
                      </div>
                    </div>
                    <span className="text-[11px] font-bold text-emerald-400 bg-emerald-950 px-2.5 py-1 rounded-lg border border-emerald-800/80 group-hover:bg-emerald-500 group-hover:text-slate-950 transition-colors">
                      เข้าใช้งาน ➜
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Bottom Right Page Footer */}
          <div className="pt-6 mt-6 border-t border-emerald-950/80 text-center text-[11px] text-slate-500">
            ระบบความปลอดภัยและคุ้มครองข้อมูลส่วนบุคคล (จริยธรรมการวิจัย ม.รังสิต)
          </div>
        </div>
      </div>
    </div>
  );
}
