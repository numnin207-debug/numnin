'use client';

import React from 'react';
import Link from 'next/link';
import {
  Home,
  ShoppingBag,
  MessageSquare,
  BookMarked,
  User as UserIcon,
  Repeat,
  MapPin,
  Clock,
  ShieldCheck,
  LogOut,
} from 'lucide-react';
import { User, SwapInProcess } from '@/lib/types';
import { useAuth } from '@/lib/authContext';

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
  onOpenChat,
}: SidebarProps) {
  const { logout } = useAuth();

  return (
    <aside className="w-64 flex-shrink-0 flex flex-col justify-between py-5 px-4 bg-[#0B1220] rounded-2xl m-3 mr-0 min-h-[calc(100vh-24px)] text-white shadow-card">
      {/* Top Section */}
      <div className="space-y-6">
        {/* BookLoop Brand Logo */}
        <Link href="/" className="flex items-center gap-3 px-2 py-1 group">
          <div className="w-10 h-10 rounded-xl bg-[#2FB57F] p-0.5 shadow-glow-sm flex items-center justify-center text-[#0B1220]">
            {/* Minimal open-book icon forming a circular loop arrow */}
            <svg
              className="w-6 h-6 text-[#0B1220] group-hover:rotate-180 transition-transform duration-500"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" />
              <path d="M6 6h10" />
              <path d="M6 10h10" />
              <path d="m14 14 3 3-3 3" />
              <path d="M17 17H8a2 2 0 0 1-2-2" />
            </svg>
          </div>
          <div>
            <span className="font-extrabold text-xl tracking-tight text-white font-sans">
              Book<span className="text-[#2FB57F]">Loop</span>
            </span>
            <p className="text-[10px] text-[#CDEBDD] font-medium tracking-wide">
              Campus Marketplace
            </p>
          </div>
        </Link>

        {/* Navigation Menu */}
        <nav className="space-y-1.5 pt-1">
          {/* Home */}
          <button
            onClick={() => onTabChange('home')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              currentTab === 'home'
                ? 'bg-[#2FB57F] text-[#0B1220] shadow-glow-sm font-bold'
                : 'text-slate-300 hover:bg-[#141E33] hover:text-white'
            }`}
          >
            <Home className="w-4 h-4" />
            <span>Home</span>
          </button>

          {/* Marketplace */}
          <button
            onClick={() => onTabChange('marketplace')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              currentTab === 'marketplace'
                ? 'bg-[#2FB57F] text-[#0B1220] shadow-glow-sm font-bold'
                : 'text-slate-300 hover:bg-[#141E33] hover:text-white'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Marketplace</span>
          </button>

          {/* Chat */}
          <Link
            href="/messages"
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-300 hover:bg-[#141E33] hover:text-white transition-all"
          >
            <div className="flex items-center gap-3">
              <MessageSquare className="w-4 h-4" />
              <span>Chat</span>
            </div>
            {unreadCount > 0 && (
              <span className="px-2 py-0.5 bg-[#2FB57F] text-[#0B1220] rounded-full text-[11px] font-black">
                {unreadCount}
              </span>
            )}
          </Link>

          {/* My Listings */}
          <Link
            href="/swaps"
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-300 hover:bg-[#141E33] hover:text-white transition-all"
          >
            <BookMarked className="w-4 h-4" />
            <span>My Listings</span>
          </Link>

          {/* Profile */}
          <Link
            href="/profile"
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-300 hover:bg-[#141E33] hover:text-white transition-all"
          >
            <UserIcon className="w-4 h-4" />
            <span>Profile</span>
          </Link>

          {/* Admin Dashboard link if user is admin */}
          {currentUser?.role === 'admin' && (
            <Link
              href="/admin"
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-[#2FB57F] bg-[#141E33] hover:bg-[#1E2C4A] transition-all"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Admin Portal</span>
            </Link>
          )}
        </nav>
      </div>

      {/* Bottom Section: Small white card "You have a swap in process" */}
      <div className="space-y-3 pt-4">
        {/* White Card with 2 student avatars, 2 textbooks, and swap-arrows icon */}
        <div className="bg-white text-[#0B1220] rounded-16 p-3.5 shadow-soft border border-slate-100">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-[11px] font-bold text-[#0B1220] tracking-tight">
              You have a swap in process
            </span>
            <span className="w-2 h-2 rounded-full bg-[#2FB57F] animate-pulse" />
          </div>

          {/* Avatars and Swap arrow */}
          <div className="flex items-center justify-between px-1 mb-2.5">
            <div className="flex flex-col items-center">
              <img
                src={activeSwap?.partnerAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80'}
                alt={activeSwap?.partnerName || 'Sam D.'}
                className="w-9 h-9 rounded-full object-cover ring-2 ring-[#2FB57F]"
              />
              <span className="text-[10px] font-semibold text-slate-700 mt-1">
                {activeSwap?.partnerName || 'Sam D.'}
              </span>
            </div>

            <div className="w-7 h-7 rounded-full bg-[#CDEBDD] flex items-center justify-center text-[#2FB57F] shadow-xs">
              <Repeat className="w-3.5 h-3.5 stroke-[2.5]" />
            </div>

            <div className="flex flex-col items-center">
              <img
                src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80'}
                alt="You"
                className="w-9 h-9 rounded-full object-cover ring-2 ring-[#2FB57F]"
              />
              <span className="text-[10px] font-semibold text-slate-700 mt-1">You</span>
            </div>
          </div>

          {/* Two textbook covers thumbnail row */}
          <div className="flex items-center justify-between bg-[#F4FBF7] rounded-xl p-2 border border-[#CDEBDD]/60 text-[10px]">
            <div className="flex items-center gap-1.5 min-w-0">
              <img
                src={activeSwap?.theirBookCover || ''}
                alt="CS201"
                className="w-6 h-8 rounded object-cover shadow-xs flex-shrink-0"
              />
              <span className="truncate max-w-[55px] font-medium text-slate-700">
                CS201
              </span>
            </div>

            <span className="text-[#2FB57F] font-bold">⇄</span>

            <div className="flex items-center gap-1.5 min-w-0 justify-end">
              <span className="truncate max-w-[55px] font-medium text-slate-700 text-right">
                DIT205
              </span>
              <img
                src={activeSwap?.yourBookCover || ''}
                alt="DIT205"
                className="w-6 h-8 rounded object-cover shadow-xs flex-shrink-0"
              />
            </div>
          </div>

          {/* Meeting Point & Time */}
          <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500">
            <span className="flex items-center gap-1 font-medium text-slate-700 truncate">
              <MapPin className="w-3 h-3 text-[#2FB57F] flex-shrink-0" />
              Library Gate 2
            </span>
            <span className="flex items-center gap-1 text-slate-500 whitespace-nowrap">
              <Clock className="w-3 h-3 flex-shrink-0" />
              Today 3 PM
            </span>
          </div>
        </div>

        {/* User Mini Bar / Quick Login */}
        {currentUser ? (
          <div className="flex items-center justify-between p-2 rounded-xl bg-[#141E33] border border-white/5">
            <Link href="/profile" className="flex items-center gap-2 min-w-0">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-8 h-8 rounded-full object-cover ring-1 ring-[#2FB57F]"
              />
              <div className="min-w-0">
                <p className="text-xs font-bold text-white truncate">{currentUser.name}</p>
                <p className="text-[10px] text-[#CDEBDD] truncate">{currentUser.roleTitle || 'Verified'}</p>
              </div>
            </Link>
            <Link
              href="/logout"
              className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-white/5 transition-colors"
              title="Logout"
            >
              <LogOut className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <Link
            href="/login"
            className="block w-full py-2.5 px-3 rounded-xl bg-[#2FB57F] hover:bg-[#269c6c] text-[#0B1220] text-xs font-bold text-center transition-colors shadow-glow-sm"
          >
            Sign In with Campus Email
          </Link>
        )}
      </div>
    </aside>
  );
}
