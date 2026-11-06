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
  Building,
  GraduationCap,
  Sparkles
} from 'lucide-react';
import { useAuth } from '@/lib/authContext';
import { FACULTIES } from '@/lib/mockData';

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();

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
        setInputOtp(data.otp); // autofill for test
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
    });
    setLoading(false);

    if (result.success) {
      router.push('/');
    } else {
      setError(result.error || 'ลงทะเบียนไม่สำเร็จ');
    }
  };

  return (
    <div className="min-h-screen bg-[#070b09] text-slate-100 flex flex-col justify-center items-center p-4 sm:p-6 lg:p-10 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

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
          Book-Themed Registration Experience
        </span>
      </div>

      {/* Realistic 3D Open Book Container */}
      <div className="w-full max-w-4xl bg-[#101713] rounded-3xl book-shadow border border-emerald-900/60 overflow-hidden relative z-10 flex flex-col md:flex-row">
        {/* Book Ribbon */}
        <div className="book-ribbon hidden md:block" />

        {/* LEFT PAGE OF THE BOOK */}
        <div className="w-full md:w-1/2 p-6 sm:p-10 bg-[#0d1410] border-b md:border-b-0 md:border-r border-emerald-950/80 flex flex-col justify-between relative book-page-lines">
          <div>
            <div className="flex items-center justify-between mb-6 pb-3 border-b border-emerald-950/80">
              <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 font-bold">
                BookLoop • Campus Community
              </span>
              <span className="text-[10px] font-mono text-slate-500">Page 03</span>
            </div>

            <div className="flex items-center gap-3 mb-5">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-glow-sm">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-white">
                  บทที่ ๒ : <span className="text-emerald-400">ลงทะเบียนนักศึกษา</span>
                </h1>
                <p className="text-xs text-slate-400">Chapter II: New Member Enrollment</p>
              </div>
            </div>

            <div className="space-y-3 my-6">
              <div className="p-3.5 rounded-2xl bg-[#090f0c] border border-emerald-900/40 text-xs text-slate-300 space-y-2">
                <div className="font-bold text-emerald-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>สิทธิประโยชน์สำหรับนักศึกษาสมาชิก BookLoop:</span>
                </div>
                <ul className="space-y-1.5 text-[11px] text-slate-400 pl-4 list-disc">
                  <li>ส่งต่อและลงประกาศหนังสือเรียนมือสองได้ไม่จำกัด</li>
                  <li>เลือกรูปแบบได้ 3 รูปแบบ: ซื้อขาย, แลกเปลี่ยน (Swap), แจกฟรี</li>
                  <li>ระบบแชตตกลงจุดนัดรับสาธารณะภายในมหาวิทยาลัย</li>
                  <li>สิทธิยืนยันตัวตนด้วยอีเมลสถาบัน ป้องกันมิจฉาชีพ 100%</li>
                </ul>
              </div>

              {/* Research & Ethical note from doc */}
              <div className="p-3 rounded-xl border border-dashed border-emerald-800/60 bg-emerald-950/20 text-center">
                <div className="text-[11px] font-bold text-emerald-300 flex items-center justify-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>มาตรฐานการคุ้มครองข้อมูลส่วนบุคคล</span>
                </div>
                <p className="text-[10px] text-slate-400 mt-1">
                  ข้อมูลจะถูกใช้เฉพาะการยืนยันความเป็นนักศึกษาจริงภายในโครงการเท่านั้น
                </p>
              </div>
            </div>
          </div>

          <div className="pt-6 mt-6 border-t border-emerald-950/80 flex items-center justify-between text-xs">
            <span className="text-slate-400">มีบัญชีนักศึกษาอยู่แล้ว?</span>
            <Link
              href="/login"
              className="text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1 group"
            >
              <span>พลิกหน้าไปเข้าสู่ระบบ (Chapter I)</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>

        {/* MIDDLE BOOK SPINE DIVIDER */}
        <div className="hidden md:block w-3 book-spine-divider flex-shrink-0" />

        {/* RIGHT PAGE OF THE BOOK (Registration Form) */}
        <div className="w-full md:w-1/2 p-6 sm:p-10 bg-[#121915] flex flex-col justify-between relative book-page-lines">
          <div>
            <div className="flex items-center justify-between mb-6 pb-3 border-b border-emerald-950/80">
              <span className="text-[10px] font-mono text-slate-500">Sec 2.1 — Registration Record</span>
              <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 font-bold">
                Page 04
              </span>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-rose-950/50 border border-rose-800 text-xs text-rose-300">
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
                      className="w-full bg-[#0a0f0d] text-white pl-9 pr-3 py-2.5 rounded-xl border border-emerald-900/60 focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block font-bold text-slate-300 mb-1">รหัสนักศึกษา *</label>
                    <input
                      type="text"
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                      required
                      placeholder="เช่น 6803834"
                      className="w-full bg-[#0a0f0d] font-mono text-white px-3 py-2.5 rounded-xl border border-emerald-900/60 focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-300 mb-1">สาขาวิชา</label>
                    <input
                      type="text"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="นวัตกรรมดิจิทัล & AI"
                      className="w-full bg-[#0a0f0d] text-white px-3 py-2.5 rounded-xl border border-emerald-900/60 focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">คณะ / วิทยาลัย *</label>
                  <select
                    value={faculty}
                    onChange={(e) => setFaculty(e.target.value)}
                    className="w-full bg-[#0a0f0d] text-white px-3 py-2.5 rounded-xl border border-emerald-900/60 focus:outline-none focus:border-emerald-400 text-xs"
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
                      placeholder="nithicha.p68@rsu.ac.th"
                      className="w-full bg-[#0a0f0d] font-mono text-white pl-9 pr-3 py-2.5 rounded-xl border border-emerald-900/60 focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-3 rounded-xl shadow-glow-sm hover:shadow-glow-green transition-all flex items-center justify-center gap-2 text-xs sm:text-sm"
                  >
                    <KeyRound className="w-4 h-4" />
                    <span>{loading ? 'กำลังตรวจสอบ...' : 'ถัดไป: ขอรหัส OTP ยืนยันตัวตน'}</span>
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleCompleteRegister} className="space-y-4">
                <div className="p-4 bg-emerald-950/40 rounded-2xl border border-emerald-800/80 text-center space-y-1">
                  <span className="text-[11px] text-emerald-300 font-medium">
                    รหัส OTP ยืนยันการลงทะเบียนส่งไปยัง <strong>{email}</strong>
                  </span>
                  <div className="text-2xl font-mono font-black text-emerald-400 tracking-[0.3em] my-1">
                    {simulatedOtp}
                  </div>
                  <span className="text-[10px] text-emerald-500 block">
                    (ระบบจำลองรหัส OTP อัตโนมัติสำหรับทดสอบโครงงาน)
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
                  <span>บันทึกประวัติและเปิดใช้งานบัญชี BookLoop</span>
                </button>

                <button
                  type="button"
                  onClick={() => setStep('info')}
                  className="w-full text-center text-xs text-slate-400 hover:text-emerald-300 py-1"
                >
                  ← แก้ไขข้อมูลส่วนตัว
                </button>
              </form>
            )}
          </div>

          <div className="pt-6 mt-6 border-t border-emerald-950/80 text-center text-[11px] text-slate-500">
            วิทยาลัยนวัตกรรมดิจิทัลเทคโนโลยี มหาวิทยาลัยรังสิต
          </div>
        </div>
      </div>
    </div>
  );
}
