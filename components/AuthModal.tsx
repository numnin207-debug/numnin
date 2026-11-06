'use client';

import React, { useState } from 'react';
import { X, ShieldCheck, Mail, KeyRound, Check, Sparkles, GraduationCap, ShieldAlert, BookOpen } from 'lucide-react';
import { User, UserRole } from '@/lib/types';
import { INITIAL_USERS } from '@/lib/mockData';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: User) => void;
}

export default function AuthModal({ isOpen, onClose, onLoginSuccess }: AuthModalProps) {
  const [selectedRole, setSelectedRole] = useState<UserRole>('student');
  const [email, setEmail] = useState('nithicha.p68@rsu.ac.th');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [inputOtp, setInputOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'roles' | 'otp'>('roles');

  if (!isOpen) return null;

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    if (role === 'student') setEmail('nithicha.p68@rsu.ac.th');
    else if (role === 'faculty') setEmail('nitthanet.n@rsu.ac.th');
    else if (role === 'admin') setEmail('admin.bookloop@rsu.ac.th');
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
        setError(data.error || 'กรุณาใช้อีเมลสถาบัน (@rsu.ac.th, @*.ac.th)');
      } else {
        setOtpCode(data.otp);
        setInputOtp(data.otp);
        setOtpSent(true);
      }
    } catch (err: any) {
      setError(err.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อ');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inputOtp !== otpCode) {
      setError('รหัส OTP ไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง');
      return;
    }

    setLoading(true);
    const user = INITIAL_USERS.find((u) => u.email.toLowerCase() === email.toLowerCase() || u.role === selectedRole);
    if (user) {
      onLoginSuccess(user);
      onClose();
    } else {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'login', email }),
      });
      const data = await res.json();
      if (data.success && data.user) {
        onLoginSuccess(data.user);
        onClose();
      } else {
        setError(data.error || 'เข้าสู่ระบบไม่สำเร็จ');
      }
    }
    setLoading(false);
  };

  const handleSelectDemoUser = (user: User) => {
    onLoginSuccess(user);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="book-cover rounded-[28px] max-w-md w-full border-2 border-emerald-900 p-6 sm:p-8 relative shadow-2xl text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-[#16221b] hover:bg-[#203328] text-slate-300 flex items-center justify-center transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center mb-5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto mb-2 shadow-glow-sm">
            <BookOpen className="w-6 h-6" />
          </div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 font-bold">
            Book Cover Edition
          </span>
          <h2 className="text-xl font-black text-white font-serif mt-0.5">เข้าสู่ระบบตามกลุ่มสิทธิ์</h2>
          <p className="text-xs text-slate-300 mt-1">
            เลือกระดับสิทธิ์: นักศึกษา • อาจารย์/หอสมุด • แอดมิน
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex bg-[#0b120e] p-1 rounded-xl mb-4 text-xs font-semibold border border-emerald-950">
          <button
            onClick={() => setActiveTab('roles')}
            className={`flex-1 py-1.5 rounded-lg transition-all ${
              activeTab === 'roles' ? 'bg-emerald-500 text-slate-950 font-bold shadow-glow-sm' : 'text-slate-400'
            }`}
          >
            เลือกกลุ่มสิทธิ์ (1-Click)
          </button>
          <button
            onClick={() => setActiveTab('otp')}
            className={`flex-1 py-1.5 rounded-lg transition-all ${
              activeTab === 'otp' ? 'bg-emerald-500 text-slate-950 font-bold shadow-glow-sm' : 'text-slate-400'
            }`}
          >
            อีเมลสถาบัน & OTP
          </button>
        </div>

        {error && (
          <div className="mb-3 p-2.5 rounded-xl bg-rose-950/60 border border-rose-800 text-xs text-rose-300">
            {error}
          </div>
        )}

        {activeTab === 'roles' ? (
          <div className="space-y-2">
            {INITIAL_USERS.map((u) => (
              <div
                key={u.id}
                onClick={() => handleSelectDemoUser(u)}
                className="flex items-center gap-3 p-3 rounded-2xl bg-[#0e1612] border border-emerald-950 hover:border-emerald-500 cursor-pointer transition-all group"
              >
                <img
                  src={u.avatar}
                  alt={u.name}
                  className="w-10 h-10 rounded-xl object-cover ring-1 ring-emerald-500/40"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-bold text-white group-hover:text-emerald-300 truncate">
                    {u.name}
                  </div>
                  <div className="text-[11px] text-emerald-400 font-mono">
                    {u.role === 'admin' ? '🛡️ ผู้ดูแลระบบ (Admin)' : u.role === 'faculty' ? '📚 อาจารย์/หอสมุด (Faculty)' : '🎓 นักศึกษา (Student)'}
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono truncate">{u.email}</div>
                </div>
                <span className="text-[11px] font-bold text-slate-950 bg-emerald-400 px-2.5 py-1 rounded-lg">
                  เลือก
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div>
            {!otpSent ? (
              <form onSubmit={handleRequestOtp} className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">
                    อีเมลสถาบันการศึกษา (@rsu.ac.th, @*.ac.th) *
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="student@rsu.ac.th"
                    className="w-full bg-[#080d0a] text-white px-3 py-2.5 rounded-xl border border-emerald-900/80 focus:outline-none focus:border-emerald-400 font-mono"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-2.5 rounded-xl shadow-glow-sm transition-all"
                >
                  {loading ? 'กำลังส่งรหัส...' : 'ขอรหัส OTP เข้าสู่ระบบ'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-3 text-xs">
                <div className="p-3 bg-emerald-950/40 rounded-xl border border-emerald-800 text-center">
                  <span className="text-[11px] text-emerald-300">รหัส OTP จำลอง:</span>
                  <div className="text-xl font-mono font-bold text-emerald-400 tracking-widest my-1">
                    {otpCode}
                  </div>
                </div>

                <input
                  type="text"
                  value={inputOtp}
                  onChange={(e) => setInputOtp(e.target.value)}
                  required
                  maxLength={6}
                  className="w-full text-center text-lg font-mono font-bold tracking-widest bg-[#080d0a] text-emerald-300 py-2 rounded-xl border border-emerald-900/80 focus:outline-none focus:border-emerald-400"
                />

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-2.5 rounded-xl shadow-glow-sm transition-all"
                >
                  ยืนยันรหัส OTP
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
