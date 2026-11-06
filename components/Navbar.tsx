'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Repeat,
  Home,
  PlusCircle,
  MessageSquare,
  User as UserIcon,
  LogOut,
  LogIn,
  MapPin,
  ShieldCheck,
  ChevronDown,
  Sparkles,
  ShieldAlert,
  GraduationCap
} from 'lucide-react';
import { useAuth } from '@/lib/authContext';
import { CAMPUS_LOCATIONS } from '@/lib/mockData';

export default function Navbar() {
  const pathname = usePathname();
  const { currentUser } = useAuth();
  const [selectedCampus, setSelectedCampus] = useState(CAMPUS_LOCATIONS[0]);
  const [showCampusDropdown, setShowCampusDropdown] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  const navLinks = [
    { href: '/', label: 'ตลาดย่อย (Market)', icon: Home },
    { href: '/swaps', label: 'สถานะแลกเปลี่ยน (Swaps)', icon: Repeat },
    { href: '/messages', label: 'ข้อความ (Chat)', icon: MessageSquare },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#070b09]/95 backdrop-blur-md border-b border-emerald-950/80 px-4 lg:px-8 py-3 text-slate-100 shadow-lg">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 p-0.5 shadow-glow-sm group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-[#080d0b] rounded-[14px] flex items-center justify-center text-emerald-400">
              <Repeat className="w-5 h-5 text-emerald-400 group-hover:rotate-180 transition-transform duration-500" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-xl tracking-tight text-white group-hover:text-emerald-400 transition-colors">
                Book<span className="text-emerald-400">Loop</span>
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-950 text-emerald-300 border border-emerald-800/80 px-1.5 py-0.5 rounded-full">
                RSU
              </span>
            </div>
            <p className="text-[10px] text-slate-400 -mt-0.5">Campus Book Marketplace</p>
          </div>
        </Link>

        {/* Campus Location Picker */}
        <div className="relative hidden md:block">
          <button
            onClick={() => setShowCampusDropdown(!showCampusDropdown)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#111915] hover:bg-[#18231e] border border-emerald-900/60 text-slate-200 text-xs font-semibold transition-all"
          >
            <MapPin className="w-3.5 h-3.5 text-emerald-400" />
            <span className="truncate max-w-[160px]">{selectedCampus}</span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>

          {showCampusDropdown && (
            <div className="absolute left-0 mt-2 w-72 bg-[#101713] rounded-2xl shadow-2xl border border-emerald-900/80 py-2 z-50">
              <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                เลือกวิทยาเขต / สถาบันการศึกษา
              </div>
              {CAMPUS_LOCATIONS.map((c) => (
                <button
                  key={c}
                  onClick={() => {
                    setSelectedCampus(c);
                    setShowCampusDropdown(false);
                  }}
                  className={`w-full text-left px-3.5 py-2 text-xs flex items-center justify-between hover:bg-emerald-950/60 transition-colors ${
                    selectedCampus === c ? 'text-emerald-300 font-bold bg-emerald-950/40' : 'text-slate-300'
                  }`}
                >
                  <span>{c}</span>
                  {selectedCampus === c && <span className="text-emerald-400">✓</span>}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Nav Links */}
        <nav className="hidden lg:flex items-center gap-1 bg-[#101714] p-1 rounded-2xl border border-emerald-900/50">
          {navLinks.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-emerald-500 text-slate-950 font-bold shadow-glow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-emerald-950/50'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-slate-950' : 'text-emerald-400'}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Action Buttons & User Section */}
        <div className="flex items-center gap-2.5">
          {/* Post Listing CTA button */}
          <Link
            href="/create-listing"
            className="flex items-center gap-1.5 bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 text-xs font-bold py-2 px-3.5 rounded-xl shadow-glow-sm transition-all duration-200"
          >
            <PlusCircle className="w-4 h-4" />
            <span className="hidden sm:inline">ลงประกาศหนังสือ</span>
          </Link>

          {/* User Menu / Login */}
          {currentUser ? (
            <div className="relative">
              <button
                onClick={() => setShowUserDropdown(!showUserDropdown)}
                className="flex items-center gap-2 p-1 pl-2 bg-[#121915] hover:bg-[#18221d] rounded-2xl border border-emerald-900/60 transition-colors"
              >
                <div className="text-right hidden sm:block">
                  <div className="text-xs font-bold text-white truncate max-w-[120px]">{currentUser.name}</div>
                  <div className="text-[10px] text-emerald-400 font-mono">
                    {currentUser.role === 'admin' ? '🛡️ ผู้ดูแลระบบ' : currentUser.role === 'faculty' ? '📚 อาจารย์/หอสมุด' : '🎓 นักศึกษา'}
                  </div>
                </div>
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-8 h-8 rounded-xl object-cover ring-1 ring-emerald-500/50"
                />
              </button>

              {showUserDropdown && (
                <div className="absolute right-0 mt-2 w-64 bg-[#101713] rounded-2xl shadow-2xl border border-emerald-900/80 p-2 z-50 animate-in fade-in zoom-in-95">
                  <div className="p-2.5 border-b border-emerald-950/80">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-xs text-white truncate">{currentUser.name}</span>
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    </div>
                    <p className="text-[11px] text-emerald-400 font-bold mt-0.5">
                      {currentUser.roleTitle || 'นักศึกษา'}
                    </p>
                    <p className="text-[10px] text-slate-400 font-mono mt-0.5">{currentUser.email}</p>
                  </div>

                  <div className="py-1 space-y-0.5 text-xs">
                    <Link
                      href="/profile"
                      onClick={() => setShowUserDropdown(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-emerald-950/60 transition-colors"
                    >
                      <UserIcon className="w-3.5 h-3.5 text-emerald-400" />
                      <span>โปรไฟล์และจัดการสิทธิ์</span>
                    </Link>
                    <Link
                      href="/swaps"
                      onClick={() => setShowUserDropdown(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-emerald-950/60 transition-colors"
                    >
                      <Repeat className="w-3.5 h-3.5 text-emerald-400" />
                      <span>การแลกเปลี่ยนและนัดรับของฉัน</span>
                    </Link>
                    <Link
                      href="/login"
                      onClick={() => setShowUserDropdown(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-emerald-950/60 transition-colors"
                    >
                      <ShieldAlert className="w-3.5 h-3.5 text-emerald-400" />
                      <span>สลับสิทธิ์การเข้าถึง (สลับกลุ่ม)</span>
                    </Link>
                    <Link
                      href="/logout"
                      onClick={() => setShowUserDropdown(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl text-rose-400 hover:bg-rose-950/40 transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>ออกจากระบบ (Logout)</span>
                    </Link>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <Link
                href="/login"
                className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300 bg-emerald-950/60 hover:bg-emerald-950 rounded-xl border border-emerald-900/60 transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>เข้าสู่ระบบ</span>
              </Link>
              <Link
                href="/register"
                className="hidden sm:flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-xl transition-colors shadow-glow-sm"
              >
                <span>สมัครสมาชิก</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
