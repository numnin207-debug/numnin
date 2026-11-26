'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  BookOpen,
  User as UserIcon,
  Mail,
  Lock,
  Eye,
  EyeOff,
  GraduationCap,
  Building,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Repeat,
  Tag,
  Gift,
  MapPin,
} from 'lucide-react';
import { useAuth } from '@/lib/authContext';
import { RSU_FACULTIES } from '@/lib/mockData';

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();

  const [name, setName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [faculty, setFaculty] = useState(RSU_FACULTIES[0]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // ตรวจสอบอีเมล @rsu.ac.th แบบ Real-time
  const cleanEmail = email.trim().toLowerCase();
  const hasTyped = cleanEmail.length > 0;
  const isRsuDomain = /^[^\s@]+@rsu\.ac\.th$/i.test(cleanEmail);
  const isInvalidDomain = hasTyped && cleanEmail.includes('@') && !isRsuDomain;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name || !studentId || !email || !password) {
      setError('กรุณากรอกข้อมูลให้ครบถ้วนทุกช่อง');
      return;
    }

    if (!isRsuDomain) {
      setError('กรุณาใช้อีเมลของมหาวิทยาลัยรังสิต (@rsu.ac.th) เท่านั้น');
      return;
    }

    if (password.length < 6) {
      setError('รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร');
      return;
    }

    if (password !== confirmPassword) {
      setError('รหัสผ่านทั้งสองช่องไม่ตรงกัน');
      return;
    }

    if (!agreeTerms) {
      setError('กรุณายอมรับเงื่อนไขและข้อตกลงการใช้งาน');
      return;
    }

    try {
      setLoading(true);
      const res = await register({
        name: name.trim(),
        email: cleanEmail,
        password,
        studentId: studentId.trim(),
        faculty,
        campus: 'มหาวิทยาลัยรังสิต',
        role: 'student',
      });

      if (res.success) {
        router.push('/');
      } else {
        setError(res.error || 'เกิดข้อผิดพลาดในการสมัครสมาชิก');
      }
    } catch (err: any) {
      setError(err.message || 'เกิดข้อผิดพลาดในการสมัครสมาชิก');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-10 px-4 flex items-center justify-center bg-light-oak">
      <div className="w-full max-w-4xl bg-white rounded-3xl overflow-hidden shadow-2xl border border-[#D5B892] flex flex-col md:flex-row">
        
        {/* ── Left Side: รูปภาพอินโฟกราฟิกหนังสือ (Book Infographic Illustration) ── */}
        <div className="w-full md:w-5/12 bg-dark-wood p-6 sm:p-8 text-white flex flex-col justify-between relative overflow-hidden">
          
          {/* Background Ambient Glow */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#E58A2B]/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-[#9C743D]/20 rounded-full blur-2xl pointer-events-none" />

          {/* Top Brand Logo */}
          <div className="relative z-10 flex items-center justify-between mb-4">
            <Link href="/" className="inline-flex items-center gap-2 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#E58A2B] to-[#C97217] flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform border border-amber-400/30">
                <BookOpen className="w-4.5 h-4.5 text-white" />
              </div>
              <span className="text-xl font-black tracking-tight text-white">
                Book<span className="text-[#E58A2B]">Loop</span>
              </span>
            </Link>
            <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#E58A2B]/20 text-amber-200 border border-amber-400/30">
              RSU Edition
            </span>
          </div>

          {/* ══════════════════════════════════════════════════════════════════
              BOOK INFOGRAPHIC ILLUSTRATION (ภาพอินโฟกราฟิกหนังสือ)
          ══════════════════════════════════════════════════════════════════ */}
          <div className="relative z-10 my-auto py-2">
            
            {/* SVG Visual Book Infographic */}
            <div className="bg-[#150B07]/80 rounded-2xl p-4 border border-[#4A2D1C] shadow-inner mb-4">
              <svg viewBox="0 0 320 180" className="w-full h-auto" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* Background Grid Accent */}
                <pattern id="grid-dots" width="16" height="16" patternUnits="userSpaceOnUse">
                  <circle cx="2" cy="2" r="1" fill="rgba(229,138,43,0.15)" />
                </pattern>
                <rect width="320" height="180" fill="url(#grid-dots)" />

                {/* Floating Loop Arrow Circle */}
                <circle cx="160" cy="85" r="70" stroke="rgba(229,138,43,0.25)" strokeWidth="2" strokeDasharray="6 4" />

                {/* ── STACKED BOOKS (กองหนังสือด้านล่าง) ── */}
                {/* Book 3 (Bottom - Navy) */}
                <rect x="75" y="132" width="170" height="16" rx="3" fill="#1C2E4A" stroke="#2D456B" strokeWidth="1.5" />
                <rect x="235" y="135" width="8" height="10" rx="1" fill="#EDE4D3" />
                <text x="85" y="144" fill="#88A2C8" fontSize="8" fontFamily="sans-serif" fontWeight="bold">DIT205 DATABASE</text>

                {/* Book 2 (Middle - Emerald) */}
                <rect x="85" y="117" width="150" height="16" rx="3" fill="#1B4D36" stroke="#2A7352" strokeWidth="1.5" />
                <rect x="225" y="120" width="8" height="10" rx="1" fill="#EDE4D3" />
                <text x="95" y="129" fill="#A3D4BD" fontSize="8" fontFamily="sans-serif" fontWeight="bold">CS201 ALGORITHMS</text>

                {/* Book 1 (Top Open Book - Orange/Gold) */}
                <g transform="translate(160, 80)">
                  {/* Left Page */}
                  <path d="M 0 10 Q -35 -5 -65 5 L -65 -25 Q -35 -35 0 -20 Z" fill="#FAF5E8" stroke="#D5C5A8" strokeWidth="1.2" />
                  {/* Right Page */}
                  <path d="M 0 10 Q 35 -5 65 5 L 65 -25 Q 35 -35 0 -20 Z" fill="#FFFDF9" stroke="#D5C5A8" strokeWidth="1.2" />
                  {/* Spine Center */}
                  <path d="M 0 -20 L 0 10" stroke="#E58A2B" strokeWidth="3" strokeLinecap="round" />
                  {/* Gold Bookmark Ribbon */}
                  <path d="M 0 -20 L 5 20 L 0 16 L -5 20 Z" fill="#E58A2B" />
                  {/* Page Lines (Left) */}
                  <line x1="-50" y1="-18" x2="-15" y2="-12" stroke="#C5B598" strokeWidth="1.2" strokeLinecap="round" />
                  <line x1="-50" y1="-10" x2="-15" y2="-4" stroke="#C5B598" strokeWidth="1.2" strokeLinecap="round" />
                  <line x1="-50" y1="-2" x2="-20" y2="4" stroke="#C5B598" strokeWidth="1.2" strokeLinecap="round" />
                  {/* Page Lines (Right) */}
                  <line x1="15" y1="-12" x2="50" y2="-18" stroke="#C5B598" strokeWidth="1.2" strokeLinecap="round" />
                  <line x1="15" y1="-4" x2="50" y2="-10" stroke="#C5B598" strokeWidth="1.2" strokeLinecap="round" />
                  <line x1="20" y1="4" x2="50" y2="-2" stroke="#C5B598" strokeWidth="1.2" strokeLinecap="round" />
                </g>

                {/* ── 3 LOOP ORBITS (แลกเปลี่ยน - ซื้อขาย - แจกฟรี) ── */}
                {/* Orbit 1: Swap (Top Left) */}
                <g transform="translate(60, 45)">
                  <circle r="18" fill="#1C2E4A" stroke="#3A5E94" strokeWidth="1.5" />
                  <text x="0" y="3" textAnchor="middle" fill="#CDEBDD" fontSize="10" fontWeight="bold">🔄</text>
                  <text x="0" y="27" textAnchor="middle" fill="#F5EDD0" fontSize="8" fontWeight="bold">SWAP</text>
                </g>

                {/* Orbit 2: Sell (Top Right) */}
                <g transform="translate(260, 45)">
                  <circle r="18" fill="#5A3215" stroke="#E58A2B" strokeWidth="1.5" />
                  <text x="0" y="3" textAnchor="middle" fill="#E58A2B" fontSize="10" fontWeight="bold">🏷️</text>
                  <text x="0" y="27" textAnchor="middle" fill="#F5EDD0" fontSize="8" fontWeight="bold">SELL</text>
                </g>

                {/* Orbit 3: Free (Bottom Center) */}
                <g transform="translate(160, 162)">
                  <rect x="-30" y="-10" width="60" height="18" rx="9" fill="#2E4A28" stroke="#4E8244" strokeWidth="1.2" />
                  <text x="0" y="3" textAnchor="middle" fill="#A8E6A1" fontSize="9" fontWeight="bold">🎁 FREE</text>
                </g>

                {/* Sparkles Decoration */}
                <path d="M 120 30 Q 120 35 125 35 Q 120 35 120 40 Q 120 35 115 35 Q 120 35 120 30 Z" fill="#E58A2B" />
                <path d="M 210 25 Q 210 29 214 29 Q 210 29 210 33 Q 210 29 206 29 Q 210 29 210 25 Z" fill="#E58A2B" />
              </svg>
            </div>

            {/* ── 3-STEP VISUAL INFOGRAPHIC FLOW ── */}
            <div className="grid grid-cols-3 gap-2 text-center">
              {/* Step 1 */}
              <div className="bg-[#1C100A] p-2.5 rounded-xl border border-[#3E2415]">
                <div className="w-6 h-6 rounded-lg bg-[#E58A2B]/20 text-[#E58A2B] text-xs font-black flex items-center justify-center mx-auto mb-1">
                  1
                </div>
                <p className="text-[11px] font-bold text-white">ลงประกาศ</p>
                <p className="text-[9px] text-stone-400">วางบนชั้นไม้</p>
              </div>

              {/* Step 2 */}
              <div className="bg-[#1C100A] p-2.5 rounded-xl border border-[#3E2415]">
                <div className="w-6 h-6 rounded-lg bg-[#E58A2B]/20 text-[#E58A2B] text-xs font-black flex items-center justify-center mx-auto mb-1">
                  2
                </div>
                <p className="text-[11px] font-bold text-white">ทักแชท</p>
                <p className="text-[9px] text-stone-400">คุยตกลงดีล</p>
              </div>

              {/* Step 3 */}
              <div className="bg-[#1C100A] p-2.5 rounded-xl border border-[#3E2415]">
                <div className="w-6 h-6 rounded-lg bg-[#E58A2B]/20 text-[#E58A2B] text-xs font-black flex items-center justify-center mx-auto mb-1">
                  3
                </div>
                <p className="text-[11px] font-bold text-white">นัดรับใน RSU</p>
                <p className="text-[9px] text-stone-400">ปลอดภัย 100%</p>
              </div>
            </div>
          </div>

          {/* Bottom Security Footer */}
          <div className="pt-3 border-t border-white/10 text-[10px] text-amber-200/80 flex items-center justify-center gap-1.5 relative z-10">
            <MapPin className="w-3 h-3 text-[#E58A2B]" />
            <span>จุดนัดรับ 6 แห่งมาตรฐานทั่ว ม.รังสิต</span>
          </div>
        </div>

        {/* ── Right Side: Register Form ── */}
        <div className="w-full md:w-7/12 p-8 sm:p-10 bg-white">
          <div className="max-w-md mx-auto">
            <div className="mb-5">
              <h2 className="text-2xl font-black text-[#24140E]">สมัครสมาชิกนักศึกษา</h2>
              <p className="text-xs sm:text-sm text-stone-500 mt-1">
                กรอกข้อมูลนักศึกษาเพื่อเปิดบัญชีใช้งาน BookLoop
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2 animate-shake">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {/* Full Name */}
              <div>
                <label className="block text-xs font-bold text-[#24140E] mb-1">
                  ชื่อ-นามสกุล <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="เช่น นิธิชา ภู่เล็ก"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-sm text-black placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#E58A2B]/40 focus:border-[#E58A2B]"
                    required
                  />
                </div>
              </div>

              {/* Student ID & Faculty Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Student ID */}
                <div>
                  <label className="block text-xs font-bold text-[#24140E] mb-1">
                    รหัสนักศึกษา <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <GraduationCap className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                      placeholder="เช่น 6803834"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-sm text-black placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#E58A2B]/40 focus:border-[#E58A2B]"
                      required
                    />
                  </div>
                </div>

                {/* Faculty */}
                <div>
                  <label className="block text-xs font-bold text-[#24140E] mb-1">
                    คณะ / วิทยาลัย <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Building className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <select
                      value={faculty}
                      onChange={(e) => setFaculty(e.target.value)}
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-xs sm:text-sm text-black focus:outline-none focus:ring-2 focus:ring-[#E58A2B]/40 focus:border-[#E58A2B] appearance-none"
                    >
                      {RSU_FACULTIES.map((fac) => (
                        <option key={fac} value={fac}>
                          {fac}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* University Email */}
              <div>
                <label className="block text-xs font-bold text-[#24140E] mb-1">
                  อีเมลมหาวิทยาลัยรังสิต (@rsu.ac.th เท่านั้น) <span className="text-red-500">*</span>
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
                    className={`w-full pl-10 pr-10 py-2.5 rounded-xl border text-sm text-black placeholder:text-stone-400 transition-all focus:outline-none ${
                      isInvalidDomain
                        ? 'border-red-400 bg-red-50/40 focus:ring-2 focus:ring-red-400'
                        : isRsuDomain
                        ? 'border-emerald-500 bg-emerald-50/30 focus:ring-2 focus:ring-emerald-400'
                        : 'border-stone-300 bg-stone-50 focus:ring-2 focus:ring-[#E58A2B]/40 focus:border-[#E58A2B]'
                    }`}
                    required
                  />
                  <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
                    {isRsuDomain ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : isInvalidDomain ? (
                      <AlertCircle className="w-4 h-4 text-red-500" />
                    ) : null}
                  </div>
                </div>

                {isInvalidDomain && (
                  <p className="text-xs text-red-600 mt-1 flex items-center gap-1 font-medium">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    กรุณาใช้อีเมลของมหาวิทยาลัยรังสิต (@rsu.ac.th) เท่านั้น
                  </p>
                )}
                {isRsuDomain && (
                  <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    อีเมลมหาวิทยาลัยรังสิตถูกต้อง
                  </p>
                )}
              </div>

              {/* Password & Confirm Password */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#24140E] mb-1">
                    รหัสผ่าน <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="อย่างน้อย 6 ตัวอักษร"
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-sm text-black placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#E58A2B]/40 focus:border-[#E58A2B]"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#24140E] mb-1">
                    ยืนยันรหัสผ่าน <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="พิมพ์รหัสผ่านอีกครั้ง"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-sm text-black placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#E58A2B]/40 focus:border-[#E58A2B]"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Terms Checkbox */}
              <div className="pt-1">
                <label className="flex items-start gap-2 cursor-pointer text-xs text-stone-600">
                  <input
                    type="checkbox"
                    checked={agreeTerms}
                    onChange={(e) => setAgreeTerms(e.target.checked)}
                    className="mt-0.5 rounded text-[#E58A2B] focus:ring-[#E58A2B]"
                  />
                  <span>
                    ฉันยอมรับกฎการแลกเปลี่ยน-ซื้อขายหนังสือ และข้อตกลงของชุมชนนักศึกษา ม.รังสิต
                  </span>
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full mt-3 py-3 px-4 rounded-xl bg-gradient-to-r from-[#E58A2B] to-[#C97217] hover:from-[#d67b1f] hover:to-[#b66512] text-white text-sm font-bold shadow-lg shadow-[#E58A2B]/30 hover:shadow-xl hover:shadow-[#E58A2B]/40 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <span>กำลังสร้างบัญชี...</span>
                ) : (
                  <>
                    <span>สมัครสมาชิกทันที (ไม่ต้องมี OTP)</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-5 text-center text-xs text-stone-500">
              มีบัญชีนักศึกษาอยู่แล้ว?{' '}
              <Link
                href="/login"
                className="font-bold text-[#E58A2B] hover:text-[#C97217] underline ml-1"
              >
                เข้าสู่ระบบที่นี่
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
