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
  User as UserIcon,
  GraduationCap,
  Sparkles,
  Check
} from 'lucide-react';
import { useAuth } from '@/lib/authContext';
import { FACULTIES } from '@/lib/mockData';
import { UserRole } from '@/lib/types';

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();

  const [role, setRole] = useState<UserRole>('student');
  const [name, setName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [faculty, setFaculty] = useState(FACULTIES[1]);
  const [department, setDepartment] = useState('');
  const [email, setEmail] = useState('');
  const [step, setStep] = useState<'info' | 'otp'>('info');
  const [simulatedOtp, setSimulatedOtp] = useState('');
  const [inputOtp, setInputOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleNextToOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name || !studentId || !email) {
      setError('กรุณากรอกข้อมูลสำคัญให้ครบถ้วน');
      return;
    }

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
        setInputOtp(data.otp);
        setStep('otp');
      }
    } catch (err: any) {
      setError(err.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อ');
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inputOtp !== simulatedOtp) {
      setError('รหัส OTP ไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง');
      return;
    }

    setLoading(true);
    const result = await register({
      name,
      studentId,
      faculty,
      department: department || 'สาขาวิชานวัตกรรมดิจิทัลและปัญญาประดิษฐ์',
      email,
      role,
      roleTitle: role === 'student' ? 'นักศึกษา (Student)' : 'อาจารย์ประจำสาขาวิชา (Faculty)',
    });
    setLoading(false);

    if (result.success) {
      router.push('/');
    } else {
      setError(result.error || 'ลงทะเบียนไม่สำเร็จ');
    }
  };

  return (
    <div className="min-h-screen bg-[#060907] text-slate-100 flex flex-col justify-center items-center p-4 sm:p-6 lg:p-10 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/4 right-1/3 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/3 w-[500px] h-[500px] bg-teal-500/10 rounded-full blur-[120px] pointer-events-none" />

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
          Book Cover Edition • Member Registry
        </span>
      </div>

      {/* AUTHENTIC HARDCOVER BOOK COVER DESIGN (หน้าปกสมุดลงทะเบียน) */}
      <div className="w-full max-w-2xl book-cover rounded-[32px] border-4 border-[#1b2b21] p-6 sm:p-10 relative z-10 flex flex-col justify-between overflow-hidden">
        {/* Ribbon bookmark */}
        <div className="book-ribbon" />

        {/* Book Spine */}
        <div className="absolute left-0 top-0 bottom-0 w-6 book-cover-spine border-r border-emerald-950/60 hidden sm:block" />

        {/* Gold Border Frame */}
        <div className="absolute inset-3 sm:inset-5 rounded-[24px] book-gold-border pointer-events-none" />

        {/* BOOK COVER CONTENT */}
        <div className="relative z-10 pl-0 sm:pl-4 space-y-5">
          {/* Cover Header */}
          <div className="text-center space-y-1.5 pt-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0a100d] border border-emerald-800/60 text-[10px] font-mono font-bold tracking-widest uppercase text-emerald-400">
              <Sparkles className="w-3 h-3" />
              <span>Campus Official Registry • Vol. II</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight foil-text uppercase font-serif">
              สมุดทะเบียนสมาชิกใหม่
            </h1>
            <p className="text-xs text-slate-300">
              ลงทะเบียนเปิดบัญชีผู้ใช้ใหม่สำหรับนักศึกษาและอาจารย์ภายในสถาบัน
            </p>
          </div>

          {/* Role selector on book cover */}
          <div className="flex bg-[#0b120e] p-1.5 rounded-2xl border border-emerald-900/60 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setRole('student')}
              className={`flex-1 py-2 rounded-xl transition-all flex items-center justify-center gap-2 ${
                role === 'student'
                  ? 'bg-emerald-500 text-slate-950 font-black shadow-glow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              <span>ลงทะเบียนกลุ่มนักศึกษา</span>
            </button>
            <button
              type="button"
              onClick={() => setRole('faculty')}
              className={`flex-1 py-2 rounded-xl transition-all flex items-center justify-center gap-2 ${
                role === 'faculty'
                  ? 'bg-amber-500 text-slate-950 font-black shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>ลงทะเบียนกลุ่มอาจารย์ / บุคลากร</span>
            </button>
          </div>

          {/* Central Bookplate Form */}
          <div className="bg-[#0e1612] p-5 sm:p-6 rounded-2xl border-2 border-emerald-900/60 shadow-xl space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-xs text-rose-300">
                ⚠️ {error}
              </div>
            )}

            {step === 'info' ? (
              <form onSubmit={handleNextToOtp} className="space-y-3.5 text-xs">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">ชื่อ-นามสกุล *</label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-emerald-400 absolute left-3 top-3 pointer-events-none" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      placeholder="เช่น นางสาวนิธิชา ภู่เล็ก"
                      className="w-full bg-[#080d0a] text-white pl-9 pr-3 py-2.5 rounded-xl border border-emerald-900/80 focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block font-bold text-slate-300 mb-1">
                      {role === 'student' ? 'รหัสนักศึกษา (7 หลัก) *' : 'รหัสบุคลากร / อาจารย์ *'}
                    </label>
                    <input
                      type="text"
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                      required
                      placeholder={role === 'student' ? 'เช่น 6803834' : 'FACULTY-01'}
                      className="w-full bg-[#080d0a] font-mono text-white px-3 py-2.5 rounded-xl border border-emerald-900/80 focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-300 mb-1">สาขาวิชา</label>
                    <input
                      type="text"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="นวัตกรรมดิจิทัล & AI"
                      className="w-full bg-[#080d0a] text-white px-3 py-2.5 rounded-xl border border-emerald-900/80 focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">คณะ / วิทยาลัย *</label>
                  <select
                    value={faculty}
                    onChange={(e) => setFaculty(e.target.value)}
                    className="w-full bg-[#080d0a] text-white px-3 py-2.5 rounded-xl border border-emerald-900/80 focus:outline-none focus:border-emerald-400 text-xs"
                  >
                    {FACULTIES.filter((f) => !f.includes('ทั้งหมด')).map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">
                    อีเมลสถาบันการศึกษา (@rsu.ac.th, @*.ac.th) *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-emerald-400 absolute left-3 top-3 pointer-events-none" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      placeholder="student@rsu.ac.th"
                      className="w-full bg-[#080d0a] font-mono text-white pl-9 pr-3 py-2.5 rounded-xl border border-emerald-900/80 focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black py-3 rounded-xl shadow-glow-sm hover:shadow-glow-green transition-all flex items-center justify-center gap-2 text-xs sm:text-sm"
                  >
                    <KeyRound className="w-4 h-4" />
                    <span>{loading ? 'กำลังตรวจสอบ...' : 'ถัดไป: ขอรหัส OTP ยืนยันตัวตน'}</span>
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleCompleteRegister} className="space-y-4">
                <div className="p-3.5 bg-emerald-950/40 rounded-xl border border-emerald-800/80 text-center space-y-1">
                  <span className="text-[11px] text-emerald-300 font-medium">
                    รหัส OTP ยืนยันการลงทะเบียนส่งไปยัง <strong>{email}</strong>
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
                  <span>บันทึกชื่อลงทะเบียนและเปิดใช้งานระบบ</span>
                </button>

                <button
                  type="button"
                  onClick={() => setStep('info')}
                  className="w-full text-center text-xs text-slate-400 hover:text-emerald-300"
                >
                  ← แก้ไขข้อมูล
                </button>
              </form>
            )}
          </div>

          {/* Bottom Cover Links */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs border-t border-emerald-950/80">
            <Link
              href="/login"
              className="text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1 group"
            >
              <span>มีบัญชีอยู่แล้ว? พลิกกลับไปหน้าเข้าสู่ระบบ (Vol. I)</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>

            <span className="text-[10px] font-mono text-slate-500">
              REGISTRATION DESK • RSU
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
