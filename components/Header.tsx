'use client';

import React, { useState } from 'react';
import {
  MapPin,
  Search,
  SlidersHorizontal,
  Bell,
  Menu,
  ChevronDown,
  Sparkles,
  BookMarked,
  Info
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
    <header className="sticky top-0 z-30 bg-[#f5f8f6]/90 backdrop-blur-md px-6 py-4 flex items-center justify-between gap-4 border-b border-emerald-100/60">
      {/* Left: Campus / University Location pill */}
      <div className="relative">
        <button
          onClick={() => setShowCampusDropdown(!showCampusDropdown)}
          className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#dbece2] hover:bg-[#cfded6] text-slate-700 text-xs font-semibold transition-all shadow-sm"
        >
          <div className="w-4 h-4 rounded-full border border-slate-600 flex items-center justify-center text-[10px]">
            <MapPin className="w-2.5 h-2.5 text-slate-700" />
          </div>
          <span className="truncate max-w-[140px] md:max-w-[200px]">{selectedCampus}</span>
          <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
        </button>

        {/* Dropdown list */}
        {showCampusDropdown && (
          <div className="absolute left-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-emerald-100 py-2 z-50 animate-in fade-in-50 zoom-in-95">
            <div className="px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              เลือกวิทยาเขต / มหาวิทยาลัย
            </div>
            {CAMPUS_LOCATIONS.map((campus) => (
              <button
                key={campus}
                onClick={() => {
                  onCampusChange(campus);
                  setShowCampusDropdown(false);
                }}
                className={`w-full text-left px-3.5 py-2 text-xs flex items-center justify-between hover:bg-emerald-50 transition-colors ${
                  selectedCampus === campus ? 'text-emerald-700 font-bold bg-emerald-50/60' : 'text-slate-700'
                }`}
              >
                <span>{campus}</span>
                {selectedCampus === campus && <span className="text-emerald-600">✓</span>}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Middle: Wide Search Bar */}
      <div className="flex-1 max-w-2xl relative">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="ค้นหาชื่อหนังสือ, รหัสวิชา (เช่น DIT205, DIT204), ผู้แต่ง, คณะ..."
            className="w-full bg-[#dbece2]/70 hover:bg-[#dbece2] focus:bg-white text-slate-800 placeholder-slate-500 text-xs md:text-sm pl-10 pr-10 py-2.5 rounded-full border border-transparent focus:border-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-200 transition-all shadow-inner"
          />
          <button
            onClick={onOpenFilterDrawer}
            className="absolute right-3 p-1 rounded-full text-slate-500 hover:text-slate-800 hover:bg-slate-200/50 transition-colors"
            title="ตัวกรองเพิ่มเติม"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Right: Project Doc Info, Notification, Menu & Profile */}
      <div className="flex items-center gap-2">
        {/* Project DIT204/205 Spec Badge */}
        <button
          onClick={onOpenProjectDoc}
          className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-xs font-semibold transition-colors"
          title="ดูแผนบริหารโครงการและเอกสารโครงงาน DIT204/205"
        >
          <Info className="w-3.5 h-3.5 text-emerald-700" />
          <span>โครงงาน DIT204/205</span>
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="w-9 h-9 rounded-full bg-[#dbece2]/70 hover:bg-[#dbece2] flex items-center justify-center text-slate-700 transition-colors relative"
            title="การแจ้งเตือน"
          >
            <Bell className="w-4 h-4" />
            <span className="w-2 h-2 rounded-full bg-rose-500 absolute top-2 right-2 ring-2 ring-white"></span>
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-emerald-100 p-3 z-50">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <span className="text-xs font-bold text-slate-800">การแจ้งเตือน (Notifications)</span>
                <span className="text-[10px] text-emerald-700 font-medium">ทำเครื่องหมายว่าอ่านแล้ว</span>
              </div>
              <div className="divide-y divide-slate-100 mt-2 space-y-2">
                <div className="pt-2 text-xs text-slate-600 flex gap-2">
                  <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0 text-xs">
                    🤝
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800">Sam D. ตอบรับเวลานัดแล้ว</p>
                    <p className="text-[11px] text-slate-500">นัดรับ Atomic Habits ที่หน้าหอสมุดกลาง 16:30 น.</p>
                    <span className="text-[10px] text-slate-400">10 นาทีที่แล้ว</span>
                  </div>
                </div>
                <div className="pt-2 text-xs text-slate-600 flex gap-2">
                  <div className="w-7 h-7 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center flex-shrink-0 text-xs">
                    📚
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800">มีหนังสือใหม่ในวิชา DIT205</p>
                    <p className="text-[11px] text-slate-500">Database System Concepts ลงประกาศส่งต่อ</p>
                    <span className="text-[10px] text-slate-400">1 ชั่วโมงที่แล้ว</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User Avatar */}
        {currentUser ? (
          <button
            onClick={onOpenProfile}
            className="w-9 h-9 rounded-full ring-2 ring-emerald-300 hover:ring-emerald-500 transition-all overflow-hidden flex-shrink-0 shadow-sm"
          >
            <img src={currentUser.avatar} alt={currentUser.name} className="w-full h-full object-cover" />
          </button>
        ) : (
          <button
            onClick={onOpenAuth}
            className="px-3.5 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-full transition-colors shadow-sm"
          >
            เข้าสู่ระบบ
          </button>
        )}
      </div>
    </header>
  );
}
