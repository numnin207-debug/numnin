'use client';

import React from 'react';
import {
  Home,
  Users,
  MessageSquare,
  User as UserIcon,
  PlusCircle,
  Repeat,
  MapPin,
  Clock,
  Sparkles,
  BookOpen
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
    <aside className="w-64 flex-shrink-0 flex flex-col justify-between py-6 px-4 bg-white/70 backdrop-blur-md border-r border-emerald-100 min-h-screen">
      {/* Brand & Nav */}
      <div className="space-y-6">
        {/* Brand Logo */}
        <div className="flex items-center gap-2.5 px-3 py-2 cursor-pointer" onClick={() => onTabChange('home')}>
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-500/20">
            <Repeat className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-2xl tracking-tight text-slate-800">BookLoop</span>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded-full">
                RSU
              </span>
            </div>
            <p className="text-[11px] text-slate-500 -mt-0.5 font-medium">Campus Book Exchange</p>
          </div>
        </div>

        {/* Action Button: ลงประกาศหนังสือ */}
        <div className="px-1">
          <button
            onClick={onOpenNewListing}
            className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-3 px-4 rounded-2xl shadow-sm hover:shadow transition-all duration-200 group"
          >
            <PlusCircle className="w-5 h-5 group-hover:rotate-90 transition-transform duration-200" />
            <span>ลงประกาศหนังสือ</span>
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="space-y-1.5">
          {/* Home */}
          <button
            onClick={() => onTabChange('home')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-sm font-medium transition-colors ${
              currentTab === 'home'
                ? 'bg-emerald-50 text-emerald-800 font-semibold shadow-sm'
                : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
            }`}
          >
            <Home className="w-5 h-5 text-emerald-600" />
            <span>Home</span>
          </button>

          {/* Community / Marketplace */}
          <button
            onClick={() => onTabChange('community')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-sm font-medium transition-colors ${
              currentTab === 'community'
                ? 'bg-emerald-50 text-emerald-800 font-semibold shadow-sm'
                : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
            }`}
          >
            <Users className="w-5 h-5 text-slate-500" />
            <span>Community</span>
          </button>

          {/* Messages */}
          <button
            onClick={() => onOpenChat()}
            className={`w-full flex items-center justify-between px-4 py-2.5 rounded-2xl text-sm font-medium transition-colors ${
              currentTab === 'messages'
                ? 'bg-emerald-50 text-emerald-800 font-semibold shadow-sm'
                : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
            }`}
          >
            <div className="flex items-center gap-3">
              <MessageSquare className="w-5 h-5 text-slate-500" />
              <span>Messages</span>
            </div>
            {unreadCount > 0 && (
              <span className="w-5 h-5 bg-emerald-500 text-white rounded-full text-xs flex items-center justify-center font-bold">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Profile */}
          <button
            onClick={currentUser ? onOpenProfile : onOpenAuth}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-sm font-medium transition-colors ${
              currentTab === 'profile'
                ? 'bg-emerald-50 text-emerald-800 font-semibold shadow-sm'
                : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
            }`}
          >
            <UserIcon className="w-5 h-5 text-slate-500" />
            <span>Profile</span>
          </button>
        </nav>
      </div>

      {/* Bottom Widget: You have a swap in process (Exact match to Reference Image) */}
      <div className="space-y-4 pt-4">
        {activeSwap ? (
          <div
            onClick={() => onOpenChat()}
            className="bg-white rounded-2xl p-3.5 border border-emerald-100 shadow-sm hover:shadow-md transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[12px] font-bold text-slate-700 tracking-tight">You have a swap in process</span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            </div>

            {/* People & Swap indicator */}
            <div className="flex items-center justify-between px-1 mb-3">
              {/* Left User (Partner) */}
              <div className="flex flex-col items-center">
                <img
                  src={activeSwap.partnerAvatar}
                  alt={activeSwap.partnerName}
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-emerald-200"
                />
                <span className="text-[11px] font-semibold text-slate-700 mt-1">{activeSwap.partnerName}</span>
              </div>

              {/* Swap Arrows */}
              <div className="w-7 h-7 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-700 group-hover:rotate-180 transition-transform duration-300">
                <Repeat className="w-4 h-4" />
              </div>

              {/* Right User (You) */}
              <div className="flex flex-col items-center">
                <img
                  src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'}
                  alt="You"
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-emerald-200"
                />
                <span className="text-[11px] font-semibold text-slate-700 mt-1">You</span>
              </div>
            </div>

            {/* Book covers thumbnail row */}
            <div className="flex items-center justify-between bg-slate-50 rounded-xl p-2 border border-slate-100">
              <div className="flex items-center gap-1.5">
                <img
                  src={activeSwap.theirBookCover}
                  alt={activeSwap.theirBookTitle}
                  className="w-8 h-10 rounded object-cover shadow-sm"
                />
                <div className="text-[10px] max-w-[70px] truncate text-slate-600 font-medium leading-tight">
                  {activeSwap.theirBookTitle}
                </div>
              </div>

              <div className="text-slate-400 text-xs">⇄</div>

              <div className="flex items-center gap-1.5 justify-end">
                <div className="text-[10px] max-w-[70px] truncate text-slate-600 font-medium text-right leading-tight">
                  {activeSwap.yourBookTitle}
                </div>
                <img
                  src={activeSwap.yourBookCover}
                  alt={activeSwap.yourBookTitle}
                  className="w-8 h-10 rounded object-cover shadow-sm"
                />
              </div>
            </div>

            {/* Meetup point & time */}
            <div className="mt-2.5 pt-2 border-t border-slate-100 flex flex-col gap-1 text-[11px] text-slate-600">
              <div className="flex items-center gap-1 text-emerald-700 font-medium">
                <MapPin className="w-3 h-3 flex-shrink-0" />
                <span className="truncate">{activeSwap.meetingPoint}</span>
              </div>
              <div className="flex items-center gap-1 text-slate-500">
                <Clock className="w-3 h-3 flex-shrink-0" />
                <span>{activeSwap.meetingTime}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-emerald-50/60 rounded-2xl p-3 border border-emerald-100 text-center text-xs text-slate-500">
            <BookOpen className="w-6 h-6 text-emerald-500 mx-auto mb-1.5 opacity-80" />
            <p className="font-medium text-slate-700">ไม่มีรายการนัดรับในขณะนี้</p>
            <p className="text-[11px] text-slate-500 mt-0.5">ค้นหาหนังสือเพื่อเริ่มการแลกเปลี่ยน</p>
          </div>
        )}

        {/* Current user mini bar */}
        {currentUser ? (
          <div
            onClick={onOpenProfile}
            className="flex items-center gap-2.5 p-2 rounded-2xl hover:bg-slate-100 cursor-pointer transition-colors"
          >
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-9 h-9 rounded-full object-cover ring-1 ring-slate-200"
            />
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-slate-800 truncate">{currentUser.name}</div>
              <div className="text-[10px] text-emerald-700 truncate font-medium">
                {currentUser.studentId} • ยืนยันแล้ว
              </div>
            </div>
          </div>
        ) : (
          <button
            onClick={onOpenAuth}
            className="w-full py-2 px-3 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-xl transition-colors text-center"
          >
            เข้าสู่ระบบด้วยอีเมลสถาบัน
          </button>
        )}
      </div>
    </aside>
  );
}
