'use client';

import React, { useState } from 'react';
import { X, ShieldCheck, Mail, KeyRound, Check, Sparkles, User as UserIcon } from 'lucide-react';
import { User } from '@/lib/types';
import { INITIAL_USERS } from '@/lib/mockData';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: User) => void;
}

export default function AuthModal({ isOpen, onClose, onLoginSuccess }: AuthModalProps) {
  const [email, setEmail] = useState('nithicha.p68@rsu.ac.th');
  const [name, setName] = useState('นิธิชา ภู่เล็ก');
  const [studentId, setStudentId] = useState('6803834');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [inputOtp, setInputOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'email' | 'demo'>('email');

  if (!isOpen) return null;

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
        setError(data.error || 'เกิดข้อผิดพลาดในการตรวจสอบอีเมล');
      } else {
        setOtpCode(data.otp);
        setInputOtp(data.otp); // autofill for convenient review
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
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'login',
          email,
          name,
          studentId,
        }),
      });
      const data = await res.json();
      if (data.success && data.user) {
        onLoginSuccess(data.user);
        onClose();
      } else {
        setError(data.error || 'เข้าสู่ระบบไม่สำเร็จ');
      }
    } catch (err: any) {
      setError(err.message || 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectDemoUser = (user: User) => {
    onLoginSuccess(user);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-emerald-100 p-6 md:p-8 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-3 shadow-xs">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">ยืนยันตัวตนนักศึกษา</h2>
          <p className="text-xs text-slate-500 mt-1">
            BookLoop จำกัดเฉพาะนักศึกษาภายในมหาวิทยาลัยเพื่อความปลอดภัยสูงสุด
          </p>
        </div>

        {/* Tabs */}
        <div className="flex bg-slate-100 p-1 rounded-2xl mb-5 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('email')}
            className={`flex-1 py-2 rounded-xl transition-all ${
              activeTab === 'email' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            อีเมลสถาบัน (OTP)
          </button>
          <button
            onClick={() => setActiveTab('demo')}
            className={`flex-1 py-2 rounded-xl transition-all ${
              activeTab === 'demo' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            เลือกบัญชีทดสอบ (Demo)
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
            {error}
          </div>
        )}

        {activeTab === 'email' ? (
          <div>
            {!otpSent ? (
              <form onSubmit={handleRequestOtp} className="space-y-4 text-xs md:text-sm">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    อีเมลสถาบันการศึกษา (@*.ac.th / @rsu.ac.th) *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      placeholder="เช่น student@rsu.ac.th"
                      className="w-full bg-slate-50 pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-300"
                    />
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    รองรับอีเมลโดเมนสถาบันการศึกษาเพื่อยืนยันความเป็นนักศึกษาจริง
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">ชื่อ-นามสกุล</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      placeholder="นิธิชา ภู่เล็ก"
                      className="w-full bg-slate-50 px-3 py-2 rounded-xl border border-slate-200 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">รหัสนักศึกษา</label>
                    <input
                      type="text"
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                      required
                      placeholder="6803834"
                      className="w-full bg-slate-50 px-3 py-2 rounded-xl border border-slate-200 text-xs"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-2xl shadow-sm transition-colors flex items-center justify-center gap-2"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>{loading ? 'กำลังส่งรหัส...' : 'ขอรหัส OTP ยืนยันตัวตน'}</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4 text-xs md:text-sm">
                <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-100 text-center">
                  <span className="text-[11px] text-emerald-800 font-medium">
                    ระบบจำลองรหัส OTP ส่งไปยัง <strong>{email}</strong>
                  </span>
                  <div className="text-xl font-mono font-extrabold text-emerald-700 tracking-widest my-1">
                    {otpCode}
                  </div>
                  <span className="text-[10px] text-emerald-600">
                    (โหมดจัดทำโครงงาน: เติมรหัสอัตโนมัติแล้ว)
                  </span>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    กรอกรหัส OTP 6 หลัก
                  </label>
                  <input
                    type="text"
                    value={inputOtp}
                    onChange={(e) => setInputOtp(e.target.value)}
                    required
                    maxLength={6}
                    className="w-full text-center text-lg font-mono font-bold tracking-widest bg-slate-50 py-2 rounded-xl border border-slate-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-300"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-2xl shadow-sm transition-colors flex items-center justify-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  <span>ยืนยันรหัส OTP และเข้าสู่ระบบ</span>
                </button>

                <button
                  type="button"
                  onClick={() => setOtpSent(false)}
                  className="w-full text-center text-xs text-slate-500 hover:text-slate-800"
                >
                  เปลี่ยนอีเมล
                </button>
              </form>
            )}
          </div>
        ) : (
          <div className="space-y-2.5">
            <p className="text-xs text-slate-500 mb-2">
              คลิกเพื่อสลับบทบาทผู้ใช้ทันที (เหมาะสำหรับอาจารย์และผู้ประเมินในการทดสอบระบบ):
            </p>
            {INITIAL_USERS.map((u) => (
              <div
                key={u.id}
                onClick={() => handleSelectDemoUser(u)}
                className="flex items-center gap-3 p-3 rounded-2xl border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/50 cursor-pointer transition-all"
              >
                <img
                  src={u.avatar}
                  alt={u.name}
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-emerald-200"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-bold text-slate-900 truncate">{u.name}</div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {u.studentId} • {u.faculty}
                  </div>
                  <div className="text-[10px] text-emerald-700 font-medium">{u.email}</div>
                </div>
                <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-1 rounded-lg">
                  เลือก
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

