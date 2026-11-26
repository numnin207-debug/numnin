'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  BookOpen,
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '@/lib/authContext';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const reason = params.get('reason');
    if (reason === 'post_required') {
      setNotice('กรุณาเข้าสู่ระบบด้วยอีเมลมหาวิทยาลัยรังสิต (@rsu.ac.th) ก่อนโพสต์/ลงประกาศหนังสือ');
    } else if (reason === 'chat_required') {
      setNotice('กรุณาเข้าสู่ระบบด้วยอีเมลมหาวิทยาลัยรังสิต (@rsu.ac.th) ก่อนขอแลกเปลี่ยนหรือทักแชทนัดรับ');
    } else if (reason === 'login_required') {
      setNotice('กรุณาเข้าสู่ระบบด้วยอีเมลมหาวิทยาลัยรังสิต (@rsu.ac.th) ก่อนใช้งานฟีเจอร์นี้');
    }
  }, []);

  // ตรวจสอบอีเมล @rsu.ac.th แบบ Real-time
  const cleanEmail = email.trim().toLowerCase();
  const hasTyped = cleanEmail.length > 0;
  const isRsuDomain = /^[^\s@]+@rsu\.ac\.th$/i.test(cleanEmail);
  const isInvalidDomain = hasTyped && cleanEmail.includes('@') && !isRsuDomain;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('กรุณากรอกอีเมลและรหัสผ่าน');
      return;
    }

    if (!isRsuDomain) {
      setError('กรุณาใช้อีเมลของมหาวิทยาลัยรังสิต (@rsu.ac.th) เท่านั้น');
      return;
    }

    try {
      setLoading(true);
      const res = await login(cleanEmail, password);
      if (res.success) {
        if (res.user?.role === 'admin') {
          router.push('/admin');
        } else {
          router.push('/');
        }
      } else {
        setError(res.error || 'อีเมลหรือรหัสผ่านไม่ถูกต้อง');
      }
    } catch (err: any) {
      setError(err.message || 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-light-oak">
      {/* Background overlay with warm tone */}
      <div className="w-full max-w-4xl bg-white rounded-3xl overflow-hidden shadow-2xl border border-[#D5B892] flex flex-col md:flex-row">

        {/* Left Side: Dark Wood Panel with warm book branding */}
        <div className="w-full md:w-5/12 bg-dark-wood p-8 sm:p-10 text-white flex flex-col justify-between relative overflow-hidden">
          {/* Subtle glow */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#E58A2B]/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-[#9C743D]/20 rounded-full blur-2xl pointer-events-none" />

          <div>
            {/* Logo */}
            <Link href="/" className="inline-flex items-center gap-2 mb-8 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#E58A2B] to-[#C97217] flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              <span className="text-2xl font-black tracking-tight text-white">
                Book<span className="text-[#E58A2B]">Loop</span>
              </span>
            </Link>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[#F5EDD0] text-xs font-medium mb-4">
              <Sparkles className="w-3.5 h-3.5 text-[#E58A2B]" />
              แพลตฟอร์มเฉพาะ ม.รังสิต
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight text-white mb-3">
              ยินดีต้อนรับสู่ <br />
              <span className="text-[#E58A2B]">ชั้นหนังสือ RSU</span>
            </h1>

            <p className="text-sm text-stone-300 leading-relaxed">
              แหล่งส่งต่อ แลกเปลี่ยน ซื้อขาย และแจกฟรีหนังสือเรียนสำหรับนักศึกษามหาวิทยาลัยรังสิตทุกคน
            </p>
          </div>

          {/* Decorative mini bookshelf shelf preview */}
          <div className="my-8 hidden md:block">
            <div className="flex items-end justify-center gap-3 pb-1">
              <div className="w-9 h-28 bg-[#C97217] rounded-sm shadow-md flex items-center justify-center text-[9px] font-mono font-bold text-white tracking-widest [writing-mode:vertical-rl] rotate-180">
                DIT205
              </div>
              <div className="w-11 h-32 bg-[#2D5A43] rounded-sm shadow-md flex items-center justify-center text-[9px] font-mono font-bold text-[#CDEBDD] tracking-widest [writing-mode:vertical-rl] rotate-180">
                CS201
              </div>
              <div className="w-8 h-24 bg-[#E58A2B] rounded-sm shadow-md flex items-center justify-center text-[9px] font-mono font-bold text-white tracking-widest [writing-mode:vertical-rl] rotate-180">
                RSU101
              </div>
              <div className="w-10 h-30 bg-[#3A506B] rounded-sm shadow-md flex items-center justify-center text-[9px] font-mono font-bold text-white tracking-widest [writing-mode:vertical-rl] rotate-180">
                AI302
              </div>
            </div>
            {/* Wooden shelf ledge */}
            <div className="h-3 bg-gradient-to-r from-[#8B5A2B] via-[#C59B63] to-[#8B5A2B] rounded-sm shadow-lg border-t border-[#EED4B0]" />
          </div>

          <div className="pt-4 border-t border-white/10 text-xs text-stone-400 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#E58A2B]" />
            <span>ปลอดภัยด้วยระบบยืนยันอีเมล @rsu.ac.th</span>
          </div>
        </div>

        {/* Right Side: Clean Login Form */}
        <div className="w-full md:w-7/12 p-8 sm:p-12 bg-white flex flex-col justify-center">
          <div className="max-w-md mx-auto w-full">
            <div className="mb-6">
              <h2 className="text-2xl font-black text-[#24140E]">เข้าสู่ระบบ</h2>
              <p className="text-sm text-stone-500 mt-1">
                กรอกอีเมลนักศึกษา ม.รังสิต เพื่อเข้าใช้งาน
              </p>
            </div>

            {/* Notice when redirected from protected action */}
            {notice && !error && (
              <div className="mb-5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs sm:text-sm flex items-start gap-2.5">
                <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <span>{notice}</span>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm flex items-start gap-2.5 animate-shake">
                <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* University Email */}
              <div>
                <label className="block text-xs font-bold text-[#24140E] mb-1.5">
                  อีเมลมหาวิทยาลัยรังสิต <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError('');
                    }}
                    placeholder="student.id@rsu.ac.th"
                    className={`w-full pl-10 pr-10 py-3 rounded-xl border text-sm transition-all focus:outline-none ${isInvalidDomain
                      ? 'border-red-400 bg-red-50/40 text-red-900 focus:ring-2 focus:ring-red-400'
                      : isRsuDomain
                        ? 'border-emerald-500 bg-emerald-50/30 text-stone-900 focus:ring-2 focus:ring-emerald-400'
                        : 'border-stone-300 bg-stone-50 text-stone-900 focus:ring-2 focus:ring-[#E58A2B]/40 focus:border-[#E58A2B]'
                      }`}
                    required
                  />
                  {/* Status Indicator Icon */}
                  <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
                    {isRsuDomain ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : isInvalidDomain ? (
                      <AlertCircle className="w-4 h-4 text-red-500" />
                    ) : null}
                  </div>
                </div>

                {/* Real-time Domain Warning */}
                {isInvalidDomain && (
                  <p className="text-xs text-red-600 mt-1.5 flex items-center gap-1 font-medium">
                    <AlertCircle className="w-3.5 h-3.5" />
                    กรุณาใช้อีเมลของมหาวิทยาลัยรังสิต (@rsu.ac.th) เท่านั้น
                  </p>
                )}
                {isRsuDomain && (
                  <p className="text-xs text-emerald-600 mt-1.5 flex items-center gap-1 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    อีเมลมหาวิทยาลัยรังสิตถูกต้อง
                  </p>
                )}
              </div>

              {/* Password */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-[#24140E]">
                    รหัสผ่าน <span className="text-red-500">*</span>
                  </label>
                  <span className="text-[11px] text-stone-400">ไม่ต้องมีรหัส OTP</span>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError('');
                    }}
                    placeholder="กรอกรหัสผ่านของคุณ"
                    className="w-full pl-10 pr-10 py-3 rounded-xl border border-stone-300 bg-stone-50 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#E58A2B]/40 focus:border-[#E58A2B]"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 p-1"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#E58A2B] to-[#C97217] hover:from-[#d67b1f] hover:to-[#b66512] text-white text-sm font-bold shadow-lg shadow-[#E58A2B]/30 hover:shadow-xl hover:shadow-[#E58A2B]/40 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <span>กำลังเข้าสู่ระบบ...</span>
                ) : (
                  <>
                    <span>เข้าสู่ระบบ</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Link to Register */}
            <div className="mt-6 text-center text-xs text-stone-500">
              ยังไม่มีบัญชีสมาชิกใช่ไหม?{' '}
              <Link
                href="/register"
                className="font-bold text-[#E58A2B] hover:text-[#C97217] underline ml-1"
              >
                สมัครสมาชิกฟรีด้วยอีเมล RSU
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
