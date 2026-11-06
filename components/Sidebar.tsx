'use client';

import React from 'react';
import Link from 'next/link';
import {
  Home,
  MessageSquare,
  User as UserIcon,
  PlusCircle,
  Repeat,
  MapPin,
  Clock,
  BookOpen,
  ShieldAlert
} from 'lucide-react';
import { User, SwapInProcess } from '@/lib/types';

interface SidebarProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
  currentUser: User | null;
  activeSwap: SwapInProcess | null;
  unreadCount?: number;
  onOpenNewListing: () => void;
  onOpenChat: (chatId?: string) => void;
  onOpenProfile: () => void;
  onOpenAuth: () => void;
}

export default function Sidebar({
  currentTab,
  onTabChange,
  currentUser,
  activeSwap,
  unreadCount = 1,
  onOpenNewListing,
  onOpenChat,
  onOpenProfile,
  onOpenAuth,
}: SidebarProps) {
  return (
    <aside className="w-64 flex-shrink-0 flex flex-col justify-between py-6 px-4 bg-[#0a0f0d] border-r border-emerald-950/80 min-h-screen text-slate-100">
      {/* Brand & Nav */}
      <div className="space-y-6">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 px-3 py-1 cursor-pointer group">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 p-0.5 shadow-glow-sm">
            <div className="w-full h-full bg-[#080d0b] rounded-[14px] flex items-center justify-center text-emerald-400">
              <Repeat className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-2xl tracking-tight text-white group-hover:text-emerald-400 transition-colors">
                Book<span className="text-emerald-400">Loop</span>
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-950 text-emerald-400 border border-emerald-800/80 px-1.5 py-0.5 rounded-full">
                RSU
              </span>
            </div>
            <p className="text-[11px] text-slate-400 -mt-0.5 font-medium">Campus Marketplace</p>
          </div>
        </Link>

        {/* Action Button: ลงประกาศหนังสือ */}
        <div className="px-1">
          <Link
            href="/create-listing"
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-bold py-3 px-4 rounded-2xl shadow-glow-sm hover:shadow-glow-green transition-all duration-200 group"
          >
            <PlusCircle className="w-5 h-5 group-hover:rotate-90 transition-transform duration-200" />
            <span>ลงประกาศหนังสือ</span>
          </Link>
        </div>

        {/* Navigation Items */}
        <nav className="space-y-1.5">
          <button
            onClick={() => onTabChange('home')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold transition-colors ${
              currentTab === 'home'
                ? 'bg-emerald-500 text-slate-950 shadow-glow-sm'
                : 'text-slate-300 hover:bg-[#121915] hover:text-white'
            }`}
          >
            <Home className="w-4 h-4" />
            <span>Home (หน้าแรก)</span>
          </button>

          <Link
            href="/swaps"
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-slate-300 hover:bg-[#121915] hover:text-white transition-colors"
          >
            <Repeat className="w-4 h-4 text-emerald-400" />
            <span>การแลกเปลี่ยน (Swaps)</span>
          </Link>

          <Link
            href="/messages"
            className="w-full flex items-center justify-between px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-slate-300 hover:bg-[#121915] hover:text-white transition-colors"
          >
            <div className="flex items-center gap-3">
              <MessageSquare className="w-4 h-4 text-emerald-400" />
              <span>ข้อความ (Messages)</span>
            </div>
            {unreadCount > 0 && (
              <span className="w-5 h-5 bg-emerald-500 text-slate-950 rounded-full text-xs flex items-center justify-center font-black">
                {unreadCount}
              </span>
            )}
          </Link>

          <Link
            href="/profile"
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-slate-300 hover:bg-[#121915] hover:text-white transition-colors"
          >
            <UserIcon className="w-4 h-4 text-emerald-400" />
            <span>ข้อมูลโปรไฟล์ (Profile)</span>
          </Link>

          <Link
            href="/login"
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-slate-300 hover:bg-[#121915] hover:text-white transition-colors"
          >
            <ShieldAlert className="w-4 h-4 text-emerald-400" />
            <span>สลับกลุ่มสิทธิ์ (Roles)</span>
          </Link>
        </nav>
      </div>

      {/* Bottom Widget: You have a swap in process */}
      <div className="space-y-4 pt-4">
        {activeSwap ? (
          <Link
            href="/swaps"
            className="block bg-[#111915] hover:bg-[#15201b] rounded-3xl p-4 border border-emerald-900/60 shadow-lg hover:border-emerald-500/80 transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold text-emerald-400 tracking-tight">You have a swap in process</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
            </div>

            {/* People & Swap indicator */}
            <div className="flex items-center justify-between px-1 mb-3">
              <div className="flex flex-col items-center">
                <img
                  src={activeSwap.partnerAvatar}
                  alt={activeSwap.partnerName}
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-emerald-500/40"
                />
                <span className="text-[11px] font-semibold text-white mt-1">{activeSwap.partnerName}</span>
              </div>

              <div className="w-7 h-7 rounded-full bg-emerald-950 border border-emerald-800/80 flex items-center justify-center text-emerald-400 group-hover:rotate-180 transition-transform duration-300">
                <Repeat className="w-4 h-4" />
              </div>

              <div className="flex flex-col items-center">
                <img
                  src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'}
                  alt="You"
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-emerald-500/40"
                />
                <span className="text-[11px] font-semibold text-white mt-1">You</span>
              </div>
            </div>

            {/* Book covers thumbnail row */}
            <div className="flex items-center justify-between bg-[#080d0b] rounded-xl p-2 border border-emerald-950">
              <div className="flex items-center gap-1.5">
                <img
                  src={activeSwap.theirBookCover}
                  alt={activeSwap.theirBookTitle}
                  className="w-8 h-10 rounded object-cover shadow-xs"
                />
                <div className="text-[10px] max-w-[65px] truncate text-slate-300 font-medium leading-tight">
                  {activeSwap.theirBookTitle}
                </div>
              </div>

              <div className="text-emerald-500 font-mono text-xs">⇄</div>

              <div className="flex items-center gap-1.5 justify-end">
                <div className="text-[10px] max-w-[65px] truncate text-slate-300 font-medium text-right leading-tight">
                  {activeSwap.yourBookTitle}
                </div>
                <img
                  src={activeSwap.yourBookCover}
                  alt={activeSwap.yourBookTitle}
                  className="w-8 h-10 rounded object-cover shadow-xs"
                />
              </div>
            </div>

            {/* Meetup point & time */}
            <div className="mt-2.5 pt-2 border-t border-emerald-950/80 flex flex-col gap-1 text-[11px]">
              <div className="flex items-center gap-1 text-emerald-300 font-medium">
                <MapPin className="w-3 h-3 flex-shrink-0 text-emerald-400" />
                <span className="truncate">{activeSwap.meetingPoint}</span>
              </div>
              <div className="flex items-center gap-1 text-slate-400">
                <Clock className="w-3 h-3 flex-shrink-0" />
                <span>{activeSwap.meetingTime}</span>
              </div>
            </div>
          </Link>
        ) : (
          <div className="bg-[#111915] rounded-3xl p-4 border border-emerald-950 text-center text-xs text-slate-400">
            <BookOpen className="w-6 h-6 text-emerald-400 mx-auto mb-1.5 opacity-80" />
            <p className="font-semibold text-white">ไม่มีรายการนัดรับในขณะนี้</p>
            <p className="text-[11px] text-slate-400 mt-0.5">ค้นหาหนังสือเพื่อเริ่มการแลกเปลี่ยน</p>
          </div>
        )}

        {/* Current user mini bar */}
        {currentUser ? (
          <Link
            href="/profile"
            className="flex items-center gap-2.5 p-2 rounded-2xl hover:bg-[#121915] transition-colors"
          >
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-9 h-9 rounded-full object-cover ring-1 ring-emerald-500/50"
            />
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-white truncate">{currentUser.name}</div>
              <div className="text-[10px] text-emerald-400 truncate font-mono">
                {currentUser.role === 'admin' ? '🛡️ ผู้ดูแลระบบ' : currentUser.role === 'faculty' ? '📚 อาจารย์' : `${currentUser.studentId} • ยืนยันแล้ว`}
              </div>
            </div>
          </Link>
        ) : (
          <Link
            href="/login"
            className="block w-full py-2.5 px-3 text-xs font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-xl transition-colors text-center shadow-glow-sm"
          >
            เข้าสู่ระบบด้วยอีเมลสถาบัน
          </Link>
        )}
      </div>
    </aside>
  );
}
