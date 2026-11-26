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
  BookOpen,
} from 'lucide-react';
import { useAuth } from '@/lib/authContext';
import { CAMPUS_LOCATIONS } from '@/lib/mockData';

export default function Navbar() {
  const pathname = usePathname();
  const { currentUser, logout, unreadCount } = useAuth();
  const [selectedCampus, setSelectedCampus] = useState(CAMPUS_LOCATIONS[0]);
  const [showCampusDropdown, setShowCampusDropdown] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  const navLinks = [
    { href: '/', label: 'หน้าหลัก', icon: Home },
    ...(currentUser ? [{ href: '/my-posts', label: 'โพสต์ของฉัน', icon: BookOpen }] : []),
    { href: '/swaps', label: 'My Swaps', icon: Repeat },
    { href: '/chat', label: 'แชท', icon: MessageSquare },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#0B1220] border-b border-slate-800 px-4 lg:px-8 py-3 text-white shadow-md">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-[#2FB57F] p-0.5 shadow-glow-sm flex items-center justify-center text-[#0B1220]">
            <svg
              className="w-5 h-5 text-[#0B1220] group-hover:rotate-180 transition-transform duration-500"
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
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-lg tracking-tight text-white font-sans">
                Book<span className="text-[#2FB57F]">Loop</span>
              </span>
            </div>
            <p className="text-[10px] text-[#CDEBDD] -mt-0.5 font-medium">Campus Marketplace</p>
          </div>
        </Link>

        {/* Campus Location Picker */}
        <div className="relative hidden md:block">
          <button
            onClick={() => setShowCampusDropdown(!showCampusDropdown)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#141E33] hover:bg-[#1C2B47] border border-slate-700 text-slate-200 text-xs font-semibold transition-all"
          >
            <MapPin className="w-3.5 h-3.5 text-[#2FB57F]" />
            <span className="truncate max-w-[160px]">{selectedCampus}</span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>

          {showCampusDropdown && (
            <div className="absolute left-0 mt-2 w-72 bg-white text-[#0B1220] rounded-16 shadow-card border border-slate-100 py-2 z-50">
              <div className="px-4 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Select Campus
              </div>
              {CAMPUS_LOCATIONS.map((c) => (
                <button
                  key={c}
                  onClick={() => {
                    setSelectedCampus(c);
                    setShowCampusDropdown(false);
                  }}
                  className={`w-full text-left px-4 py-2 text-xs flex items-center justify-between hover:bg-[#F4FBF7] transition-colors ${
                    selectedCampus === c ? 'text-[#2FB57F] font-bold bg-[#CDEBDD]/30' : 'text-slate-700'
                  }`}
                >
                  <span>{c}</span>
                  {selectedCampus === c && <span className="text-[#2FB57F]">✓</span>}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Nav Links */}
        <nav className="hidden lg:flex items-center gap-1 bg-[#141E33] p-1 rounded-xl border border-white/5">
          {navLinks.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            const isChat = item.href === '/chat';
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-[#2FB57F] text-[#0B1220] font-bold shadow-xs'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#0B1220]' : 'text-[#2FB57F]'}`} />
                <span>{item.label}</span>
                {isChat && unreadCount > 0 && (
                  <span className="ml-1 px-1.5 py-0.2 rounded-full bg-red-600 text-white text-[10px] font-black shadow animate-pulse">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Action Buttons & User Section */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* ปุ่ม "โพสต์ของฉัน" สำหรับมือถือ/แท็บเล็ต (แสดงเมื่อผู้ใช้ล็อกอินแล้ว) */}
          {currentUser && (
            <Link
              href="/my-posts"
              className="lg:hidden flex items-center gap-1 bg-[#141E33] hover:bg-[#1E2C4A] text-[#CDEBDD] hover:text-white text-xs font-bold py-2 px-2.5 rounded-xl border border-[#2FB57F]/40 transition-all whitespace-nowrap"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#2FB57F] shrink-0" />
              <span>โพสต์ของฉัน</span>
            </Link>
          )}

          {/* Admin Dashboard button — visible ONLY when role === 'admin' */}
          {currentUser?.role === 'admin' && (
            <Link
              href="/admin"
              className="flex items-center gap-1.5 bg-red-600 hover:bg-red-500 text-white text-xs font-bold py-2 px-3 rounded-xl transition-all"
            >
              <ShieldCheck className="w-4 h-4" />
              <span className="hidden sm:inline">Admin Dashboard</span>
            </Link>
          )}

          {/* Post Listing CTA button */}
          <Link
            href="/create-listing"
            className="flex items-center gap-1.5 bg-[#2FB57F] hover:bg-[#269c6c] text-[#0B1220] text-xs font-bold py-2 px-3.5 rounded-xl shadow-glow-sm transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span className="hidden sm:inline">Sell a book +</span>
          </Link>

          {/* User Menu / Login */}
          {currentUser ? (
            <div className="relative">
              <button
                onClick={() => setShowUserDropdown(!showUserDropdown)}
                className="flex items-center gap-2 p-1 pl-2 bg-[#141E33] hover:bg-[#1E2C4A] rounded-xl border border-white/10 transition-colors"
              >
                <div className="text-right hidden sm:block">
                  <div className="text-xs font-bold text-white truncate max-w-[120px]">
                    {currentUser.name}
                  </div>
                  <div className="text-[10px] text-[#CDEBDD] font-mono">
                    {currentUser.role === 'admin' ? '🛡️ Admin' : '🎓 Student'}
                  </div>
                </div>
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-8 h-8 rounded-lg object-cover ring-1 ring-[#2FB57F]"
                />
              </button>

              {showUserDropdown && (
                <div className="absolute right-0 mt-2 w-64 bg-white text-[#0B1220] rounded-16 shadow-card border border-slate-100 p-2 z-50">
                  <div className="p-2.5 border-b border-slate-100">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-xs text-[#0B1220] truncate">{currentUser.name}</span>
                      <ShieldCheck className="w-3.5 h-3.5 text-[#2FB57F]" />
                    </div>
                    <p className="text-[11px] text-[#2FB57F] font-bold mt-0.5">
                      {currentUser.roleTitle || 'Verified Student'}
                    </p>
                    <p className="text-[10px] text-slate-500 font-mono mt-0.5">{currentUser.email}</p>
                  </div>

                  <div className="py-1 space-y-0.5 text-xs">
                    <Link
                      href="/my-posts"
                      onClick={() => setShowUserDropdown(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl text-slate-700 font-semibold hover:bg-[#F4FBF7] transition-colors"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-[#2FB57F]" />
                      <span>โพสต์ของฉัน</span>
                    </Link>
                    <Link
                      href="/profile"
                      onClick={() => setShowUserDropdown(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl text-slate-700 hover:bg-[#F4FBF7] transition-colors"
                    >
                      <UserIcon className="w-3.5 h-3.5 text-[#2FB57F]" />
                      <span>My Profile</span>
                    </Link>
                    {currentUser.role === 'admin' && (
                      <Link
                        href="/admin"
                        onClick={() => setShowUserDropdown(false)}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl text-[#2FB57F] font-bold hover:bg-[#CDEBDD]/30 transition-colors"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Admin Dashboard</span>
                      </Link>
                    )}
                    <Link
                      href="/logout"
                      onClick={() => {
                        setShowUserDropdown(false);
                        logout();
                      }}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Log Out</span>
                    </Link>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <Link
                href="/login"
                className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white hover:text-[#2FB57F] transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Log In</span>
              </Link>
              <Link
                href="/register"
                className="flex items-center gap-1 px-3.5 py-1.5 text-xs font-bold text-[#0B1220] bg-[#2FB57F] hover:bg-[#269c6c] rounded-xl transition-colors shadow-glow-sm"
              >
                <span>Sign Up</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
