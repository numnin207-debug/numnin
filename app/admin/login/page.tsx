'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Lock, Mail, Eye, EyeOff, AlertCircle, ShieldAlert } from 'lucide-react';
import { useAuth } from '@/lib/authContext';

export default function AdminLoginPage() {
  const router = useRouter();
  const { login, logout } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('กรุณากรอกอีเมลและรหัสผ่านผู้ดูแลระบบ');
      return;
    }

    try {
      setLoading(true);
      const res = await login(email.trim().toLowerCase(), password);

      if (res.success && res.user) {
        if (res.user.role === 'admin') {
          router.push('/admin');
        } else {
          await logout();
          setError('ไม่มีสิทธิ์เข้าถึง: บัญชีนี้ไม่ใช่ผู้ดูแลระบบ (role ในตาราง profiles ต้องเป็น admin)');
        }
      } else {
        setError(res.error || 'อีเมลหรือรหัสผ่านแอดมินไม่ถูกต้อง');
      }
    } catch (err: any) {
      setError(err.message || 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B1220] flex items-center justify-center p-4">
      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-red-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-[#131D31] border border-slate-700/60 rounded-3xl p-8 sm:p-10 shadow-2xl relative z-10">
        
        {/* Header Icon */}
        <div className="w-16 h-16 bg-red-500/20 border border-red-500/30 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-lg">
          <ShieldAlert className="w-8 h-8 text-red-400" />
        </div>

        <div className="text-center mb-6">
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            BookLoop Admin Portal
          </h1>
          <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
            ระบบจัดการหลังบ้านเฉพาะเจ้าหน้าที่ผู้ดูแลระบบ (Authorized Staff Only)
          </p>
          <div className="inline-block mt-3 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-[11px] font-semibold text-red-400">
            🔒 เชื่อมต่อสิทธิ์ผ่าน Supabase Auth & Profiles
          </div>
        </div>

        {error && (
          <div className="mb-5 p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-red-300 text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              อีเมลผู้ดูแลระบบ (Admin Email)
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@rsu.ac.th"
                className="w-full pl-10 pr-3.5 py-3 rounded-xl border border-slate-700 bg-slate-900/80 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500/40 focus:border-red-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              รหัสผ่านผู้ดูแลระบบ (Password)
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="กรอกรหัสผ่านแอดมิน"
                className="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-700 bg-slate-900/80 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500/40 focus:border-red-500"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3.5 px-4 rounded-xl bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white text-sm font-bold shadow-lg shadow-red-900/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <span>กำลังตรวจสอบสิทธิ์...</span>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                <span>เข้าสู่ระบบผู้ดูแลระบบ</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
