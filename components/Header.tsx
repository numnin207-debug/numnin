'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  MapPin,
  Search,
  SlidersHorizontal,
  Bell,
  ChevronDown,
  Info,
  ShieldCheck,
  User as UserIcon,
  LogIn
} from 'lucide-react';
import { User } from '@/lib/types';
import { CAMPUS_LOCATIONS } from '@/lib/mockData';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedCampus: string;
  onCampusChange: (c: string) => void;
  currentUser: User | null;
  onOpenAuth: () => void;
  onOpenProfile: () => void;
  onOpenProjectDoc: () => void;
  onOpenFilterDrawer: () => void;
}

export default function Header({
  searchQuery,
  onSearchChange,
  selectedCampus,
  onCampusChange,
  currentUser,
  onOpenAuth,
  onOpenProfile,
  onOpenProjectDoc,
  onOpenFilterDrawer,
}: HeaderProps) {
  const [showCampusDropdown, setShowCampusDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  return (
    <header className="sticky top-0 z-30 bg-[#080d0b]/90 backdrop-blur-md px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4 border-b border-emerald-950/80">
      {/* Left: Campus / University Location pill */}
      <div className="relative">
        <button
          onClick={() => setShowCampusDropdown(!showCampusDropdown)}
          className="flex items-center gap-2 px-3 py-2 rounded-full bg-[#101713] hover:bg-[#16211b] border border-emerald-900/60 text-slate-200 text-xs font-semibold transition-all shadow-sm"
        >
          <div className="w-4 h-4 rounded-full border border-emerald-500/80 flex items-center justify-center text-[10px]">
            <MapPin className="w-2.5 h-2.5 text-emerald-400" />
          </div>
          <span className="truncate max-w-[130px] sm:max-w-[180px]">{selectedCampus}</span>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
        </button>

        {showCampusDropdown && (
          <div className="absolute left-0 mt-2 w-72 bg-[#101713] rounded-2xl shadow-2xl border border-emerald-900/80 py-2 z-50">
            <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              เลือกวิทยาเขต / มหาวิทยาลัย
            </div>
            {CAMPUS_LOCATIONS.map((campus) => (
              <button
                key={campus}
                onClick={() => {
                  onCampusChange(campus);
                  setShowCampusDropdown(false);
                }}
                className={`w-full text-left px-3.5 py-2 text-xs flex items-center justify-between hover:bg-emerald-950/60 transition-colors ${
                  selectedCampus === campus ? 'text-emerald-400 font-bold bg-emerald-950/40' : 'text-slate-300'
                }`}
              >
                <span>{campus}</span>
                {selectedCampus === campus && <span className="text-emerald-400">✓</span>}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Middle: Wide Search Bar */}
      <div className="flex-1 max-w-2xl relative">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-emerald-400 absolute left-4 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="ค้นหาชื่อหนังสือ, รหัสวิชา (DIT205, DIT204), ผู้แต่ง, คณะ..."
            className="w-full bg-[#101713] hover:bg-[#141d18] focus:bg-[#070b09] text-white placeholder-slate-500 text-xs sm:text-sm pl-10 pr-10 py-2.5 rounded-full border border-emerald-950 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all shadow-inner"
          />
          <button
            onClick={onOpenFilterDrawer}
            className="absolute right-3 p-1 rounded-full text-slate-400 hover:text-emerald-400 hover:bg-[#18231e] transition-colors"
            title="ตัวกรองเพิ่มเติม"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2">
        <Link
          href="/project-report"
          className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-950 hover:bg-emerald-900 border border-emerald-800 text-emerald-300 text-xs font-semibold transition-colors"
          title="ดูแผนบริหารโครงการและรายงาน WBS DIT204/205"
        >
          <Info className="w-3.5 h-3.5 text-emerald-400" />
          <span>โครงงาน DIT204/205</span>
        </Link>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="w-9 h-9 rounded-full bg-[#101713] hover:bg-[#16211b] border border-emerald-950 flex items-center justify-center text-slate-200 transition-colors relative"
            title="การแจ้งเตือน"
          >
            <Bell className="w-4 h-4 text-emerald-400" />
            <span className="w-2 h-2 rounded-full bg-emerald-400 absolute top-2 right-2 ring-2 ring-[#080d0b]"></span>
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-[#101713] rounded-2xl shadow-2xl border border-emerald-900/80 p-3 z-50">
              <div className="flex items-center justify-between pb-2 border-b border-emerald-950">
                <span className="text-xs font-bold text-white">การแจ้งเตือน (Notifications)</span>
                <span className="text-[10px] text-emerald-400 font-medium">อ่านทั้งหมด</span>
              </div>
              <div className="divide-y divide-emerald-950 mt-2 space-y-2">
                <div className="pt-2 text-xs text-slate-300 flex gap-2">
                  <div className="w-7 h-7 rounded-xl bg-emerald-950 text-emerald-400 border border-emerald-800 flex items-center justify-center flex-shrink-0 text-xs">
                    🤝
                  </div>
                  <div>
                    <p className="font-semibold text-white">Sam D. ตอบรับเวลานัดแล้ว</p>
                    <p className="text-[11px] text-slate-400">นัดรับ Atomic Habits ที่หน้าหอสมุดกลาง 16:30 น.</p>
                    <span className="text-[10px] text-slate-500">10 นาทีที่แล้ว</span>
                  </div>
                </div>
                <div className="pt-2 text-xs text-slate-300 flex gap-2">
                  <div className="w-7 h-7 rounded-xl bg-emerald-950 text-emerald-400 border border-emerald-800 flex items-center justify-center flex-shrink-0 text-xs">
                    📚
                  </div>
                  <div>
                    <p className="font-semibold text-white">มีหนังสือใหม่ในวิชา DIT205</p>
                    <p className="text-[11px] text-slate-400">Database System Concepts ลงประกาศส่งต่อ</p>
                    <span className="text-[10px] text-slate-500">1 ชั่วโมงที่แล้ว</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User Avatar */}
        {currentUser ? (
          <Link
            href="/profile"
            className="w-9 h-9 rounded-full ring-2 ring-emerald-500 hover:ring-emerald-400 transition-all overflow-hidden flex-shrink-0 shadow-glow-sm"
          >
            <img src={currentUser.avatar} alt={currentUser.name} className="w-full h-full object-cover" />
          </Link>
        ) : (
          <Link
            href="/login"
            className="px-3.5 py-1.5 text-xs font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-full transition-colors shadow-glow-sm flex items-center gap-1"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>เข้าสู่ระบบ</span>
          </Link>
        )}
      </div>
    </header>
  );
}
