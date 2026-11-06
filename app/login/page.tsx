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
  GraduationCap,
  ShieldAlert,
  Building,
  User as UserIcon,
  Bookmark,
  Check
} from 'lucide-react';
import { useAuth } from '@/lib/authContext';
import { INITIAL_USERS } from '@/lib/mockData';
import { UserRole } from '@/lib/types';

export default function LoginPage() {
  const router = useRouter();
  const { login, switchUser } = useAuth();

  // Selected Role Group
  const [selectedRole, setSelectedRole] = useState<UserRole>('student');
  const [email, setEmail] = useState('nithicha.p68@rsu.ac.th');
  const [otpSent, setOtpSent] = useState(false);
  const [simulatedOtp, setSimulatedOtp] = useState('');
  const [inputOtp, setInputOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Handle Role tab change
  const handleRoleChange = (role: UserRole) => {
    setSelectedRole(role);
    setOtpSent(false);
    setError('');
    if (role === 'student') {
      setEmail('nithicha.p68@rsu.ac.th');
    } else if (role === 'faculty') {
      setEmail('nitthanet.n@rsu.ac.th');
    } else if (role === 'admin') {
      setEmail('admin.bookloop@rsu.ac.th');
    }
  };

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
    // Find matching user for selected role or email
    const matchedUser = INITIAL_USERS.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() || u.role === selectedRole
    );

    if (matchedUser) {
      switchUser(matchedUser.id);
      router.push('/');
    } else {
      const result = await login(email);
      if (result.success) {
        router.push('/');
      } else {
        setError(result.error || 'เข้าสู่ระบบไม่สำเร็จ');
      }
    }
    setLoading(false);
  };

  const handleQuickRoleLogin = (userId: string) => {
    switchUser(userId);
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-[#060907] text-slate-100 flex flex-col justify-center items-center p-4 sm:p-6 lg:p-10 relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-1/3 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/3 w-[500px] h-[500px] bg-teal-500/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Top Bar Return Link */}
      <div className="w-full max-w-2xl flex items-center justify-between mb-4 z-10">
        <Link
          href="/"
          className="flex items-center gap-2 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
        >
          <ArrowRight className="w-3.5 h-3.5 rotate-180" />
          <span>กลับสู่หน้าร้านหนังสือ BookLoop</span>
        </Link>
        <span className="text-[11px] font-mono text-slate-500">
          Book Cover Edition • Role-Based Authentication
        </span>
      </div>

      {/* AUTHENTIC HARDCOVER BOOK COVER DESIGN (หน้าปกหนังสือจริง) */}
      <div className="w-full max-w-2xl book-cover rounded-[32px] border-4 border-[#1b2b21] p-6 sm:p-10 relative z-10 flex flex-col justify-between overflow-hidden">
        {/* Ribbon bookmark hanging from the top right */}
        <div className="book-ribbon" />

        {/* Book Spine (left edge spine effect) */}
        <div className="absolute left-0 top-0 bottom-0 w-6 book-cover-spine border-r border-emerald-950/60 hidden sm:block" />

        {/* Gold & Mint Foil Border around the book cover */}
        <div className="absolute inset-3 sm:inset-5 rounded-[24px] book-gold-border pointer-events-none" />

        {/* BOOK COVER CONTENT */}
        <div className="relative z-10 pl-0 sm:pl-4 space-y-6">
          {/* Cover Header & Emblem */}
          <div className="text-center space-y-2 pt-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0a100d] border border-emerald-800/60 text-[10px] font-mono font-bold tracking-widest uppercase text-emerald-400">
              <Sparkles className="w-3 h-3" />
              <span>Campus Official Edition • Vol. I</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-black tracking-tight foil-text uppercase font-serif">
              BookLoop
            </h1>
            <p className="text-xs text-slate-300 font-medium tracking-wide">
              ระบบตลาดย่อยกลางสำหรับการส่งต่อ ซื้อขาย แลกเปลี่ยน และแจกฟรีหนังสือเรียน
            </p>
          </div>

          {/* ROLE ACCESS SELECTOR (สิทธิ์เข้าถึงในแต่ละกลุ่ม) */}
          <div className="bg-[#0b120e] p-3.5 rounded-2xl border border-emerald-900/80 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>เลือกระดับสิทธิ์กลุ่มผู้ใช้งาน (Access Group):</span>
              </span>
              <span className="text-[10px] text-slate-400 font-mono">3 กลุ่มสิทธิ์</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {/* Group 1: Student */}
              <button
                type="button"
                onClick={() => handleRoleChange('student')}
                className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between gap-1.5 ${
                  selectedRole === 'student'
                    ? 'bg-emerald-950/90 border-emerald-400 shadow-glow-sm'
                    : 'bg-[#060a08] border-emerald-950 hover:border-emerald-800 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between">
                  <GraduationCap className={`w-4 h-4 ${selectedRole === 'student' ? 'text-emerald-400' : 'text-slate-500'}`} />
                  {selectedRole === 'student' && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                </div>
                <div>
                  <div className={`text-xs font-bold ${selectedRole === 'student' ? 'text-white' : 'text-slate-300'}`}>
                    ๑. นักศึกษา (Student)
                  </div>
                  <div className="text-[10px] text-slate-400 leading-tight mt-0.5">
                    ซื้อขาย แลกเปลี่ยน และแจกฟรีตำราเรียน
                  </div>
                </div>
              </button>

              {/* Group 2: Faculty */}
              <button
                type="button"
                onClick={() => handleRoleChange('faculty')}
                className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between gap-1.5 ${
                  selectedRole === 'faculty'
                    ? 'bg-amber-950/80 border-amber-400 shadow-sm'
                    : 'bg-[#060a08] border-emerald-950 hover:border-amber-800 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between">
                  <BookOpen className={`w-4 h-4 ${selectedRole === 'faculty' ? 'text-amber-400' : 'text-slate-500'}`} />
                  {selectedRole === 'faculty' && <Check className="w-3.5 h-3.5 text-amber-400" />}
                </div>
                <div>
                  <div className={`text-xs font-bold ${selectedRole === 'faculty' ? 'text-amber-200' : 'text-slate-300'}`}>
                    ๒. อาจารย์ / หอสมุด
                  </div>
                  <div className="text-[10px] text-slate-400 leading-tight mt-0.5">
                    แนะนำตำราประจำวิชา และบริจาคหนังสือฟรี
                  </div>
                </div>
              </button>

              {/* Group 3: Admin */}
              <button
                type="button"
                onClick={() => handleRoleChange('admin')}
                className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between gap-1.5 ${
                  selectedRole === 'admin'
                    ? 'bg-rose-950/80 border-rose-400 shadow-sm'
                    : 'bg-[#060a08] border-emerald-950 hover:border-rose-800 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between">
                  <ShieldCheck className={`w-4 h-4 ${selectedRole === 'admin' ? 'text-rose-400' : 'text-slate-500'}`} />
                  {selectedRole === 'admin' && <Check className="w-3.5 h-3.5 text-rose-400" />}
                </div>
                <div>
                  <div className={`text-xs font-bold ${selectedRole === 'admin' ? 'text-rose-200' : 'text-slate-300'}`}>
                    ๓. แอดมิน (Admin)
                  </div>
                  <div className="text-[10px] text-slate-400 leading-tight mt-0.5">
                    ตรวจสอบความปลอดภัย และกำกับประกาศ
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* CENTRAL BOOKPLATE FORM (ป้ายชื่อเจ้าของหนังสือกลางปก) */}
          <div className="bg-[#0e1612] p-5 sm:p-6 rounded-2xl border-2 border-emerald-900/60 shadow-xl space-y-4">
            {/* Header info of selected role */}
            <div className="flex items-center justify-between pb-3 border-b border-emerald-950/80">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs font-bold text-white">
                  เข้าสู่ระบบในฐานะ: <span className="text-emerald-400 font-bold">{
                    selectedRole === 'student' ? 'นักศึกษาทั่วไป' : selectedRole === 'faculty' ? 'อาจารย์ประจำรายวิชา / เจ้าหน้าที่หอสมุด' : 'ผู้ดูแลระบบส่วนกลาง (Admin)'
                  }</span>
                </span>
              </div>
              <span className="text-[10px] text-slate-400 font-mono">Email & OTP</span>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-xs text-rose-300">
                ⚠️ {error}
              </div>
            )}

            {!otpSent ? (
              <form onSubmit={handleRequestOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    อีเมลสถาบันการศึกษา (@rsu.ac.th, @*.ac.th) *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-emerald-400 absolute left-3.5 top-3.5 pointer-events-none" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      placeholder="เช่น student@rsu.ac.th"
                      className="w-full bg-[#080d0a] text-white text-xs sm:text-sm pl-10 pr-4 py-3 rounded-xl border border-emerald-900/80 focus:outline-none focus:border-emerald-400 font-mono"
                    />
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    {selectedRole === 'student' && 'ใช้สำหรับนักศึกษาในการค้นหาและส่งต่อตำราเรียน'}
                    {selectedRole === 'faculty' && 'ใช้สำหรับอาจารย์ในการแนะนำตำราเรียน DIT205, DIT204'}
                    {selectedRole === 'admin' && 'ใช้สำหรับแอดมินในการตรวจสอบและจัดการประกาศ'}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-2 pt-1">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black py-3 px-4 rounded-xl shadow-glow-sm hover:shadow-glow-green transition-all flex items-center justify-center gap-2 text-xs sm:text-sm"
                  >
                    <KeyRound className="w-4 h-4" />
                    <span>{loading ? 'กำลังส่งรหัส...' : 'ขอรหัส OTP ยืนยันสิทธิ์'}</span>
                  </button>

                  {/* 1-Click Demo Login button for reviewers */}
                  <button
                    type="button"
                    onClick={() => {
                      if (selectedRole === 'student') handleQuickRoleLogin('user-me');
                      else if (selectedRole === 'faculty') handleQuickRoleLogin('user-faculty');
                      else if (selectedRole === 'admin') handleQuickRoleLogin('user-admin');
                    }}
                    className="px-4 py-3 bg-[#16231c] hover:bg-[#1d2e25] text-emerald-300 font-bold rounded-xl border border-emerald-800 text-xs transition-colors whitespace-nowrap"
                    title="เข้าใช้งานทันทีด้วยบทบาทนี้ (โหมดทดสอบ)"
                  >
                    ⚡ เข้าใช้งานทันที (1-Click)
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleVerifyAndLogin} className="space-y-4">
                <div className="p-3.5 bg-emerald-950/40 rounded-xl border border-emerald-800/80 text-center space-y-1">
                  <span className="text-[11px] text-emerald-300 font-medium">
                    รหัส OTP จำลองส่งไปยัง <strong>{email}</strong>
                  </span>
                  <div className="text-2xl font-mono font-black text-emerald-400 tracking-[0.25em] my-1">
                    {simulatedOtp}
                  </div>
                  <span className="text-[10px] text-emerald-500 block">
                    (ระบบจำลองรหัส OTP อัตโนมัติพร้อมทดสอบ)
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    กรอกรหัส OTP 6 หลัก
                  </label>
                  <input
                    type="text"
                    value={inputOtp}
                    onChange={(e) => setInputOtp(e.target.value)}
                    required
                    maxLength={6}
                    className="w-full text-center text-xl font-mono font-bold tracking-widest bg-[#080d0a] text-emerald-300 py-2.5 rounded-xl border border-emerald-900/80 focus:outline-none focus:border-emerald-400"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black py-3 rounded-xl shadow-glow-sm hover:shadow-glow-green transition-all flex items-center justify-center gap-2 text-xs sm:text-sm"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>ยืนยันรหัส OTP และเปิดระบบ BookLoop</span>
                </button>

                <button
                  type="button"
                  onClick={() => setOtpSent(false)}
                  className="w-full text-center text-xs text-slate-400 hover:text-emerald-300"
                >
                  ← เปลี่ยนอีเมล
                </button>
              </form>
            )}
          </div>

          {/* Bottom Cover Footer / Barcode & Registration Link */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs border-t border-emerald-950/80">
            <Link
              href="/register"
              className="text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1 group"
            >
              <span>ยังไม่มีบัญชี? เปิดปกสมุดลงทะเบียนสมาชิกใหม่</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>

            <div className="text-[10px] font-mono text-slate-500 flex items-center gap-1.5">
              <span>ISBN 978-616-BOOK-LOOP</span>
              <span>•</span>
              <span>RSU PRESS</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
