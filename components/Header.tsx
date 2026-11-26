'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  MapPin,
  Search,
  Barcode,
  Bell,
  ChevronDown,
  LogIn,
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
  onOpenFilterDrawer: () => void;
}

export default function Header({
  searchQuery,
  onSearchChange,
  selectedCampus,
  onCampusChange,
  currentUser,
}: HeaderProps) {
  const [showCampusDropdown, setShowCampusDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md px-6 py-3.5 flex items-center justify-between gap-4 border-b border-slate-100 shadow-xs">
      {/* Location tag pill "Campus: Chulalongkorn University" with pin icon */}
      <div className="relative">
        <button
          onClick={() => setShowCampusDropdown(!showCampusDropdown)}
          className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#CDEBDD] hover:bg-[#bce4d2] text-[#0B1220] text-xs font-semibold transition-all shadow-xs"
        >
          <div className="w-4 h-4 rounded-full bg-[#2FB57F] text-white flex items-center justify-center">
            <MapPin className="w-2.5 h-2.5" />
          </div>
          <span className="font-bold">Campus:</span>
          <span className="truncate max-w-[140px] sm:max-w-[200px] text-slate-800">
            {selectedCampus}
          </span>
          <ChevronDown className="w-3.5 h-3.5 text-slate-600" />
        </button>

        {showCampusDropdown && (
          <div className="absolute left-0 mt-2 w-72 bg-white rounded-16 shadow-card border border-slate-100 py-2 z-50">
            <div className="px-4 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Select University Campus
            </div>
            {CAMPUS_LOCATIONS.map((campus) => (
              <button
                key={campus}
                onClick={() => {
                  onCampusChange(campus);
                  setShowCampusDropdown(false);
                }}
                className={`w-full text-left px-4 py-2 text-xs flex items-center justify-between hover:bg-[#F4FBF7] transition-colors ${
                  selectedCampus === campus ? 'text-[#2FB57F] font-bold bg-[#CDEBDD]/30' : 'text-slate-700'
                }`}
              >
                <span>{campus}</span>
                {selectedCampus === campus && <span className="text-[#2FB57F]">✓</span>}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Large Rounded Search Bar with ISBN / Barcode Icon */}
      <div className="flex-1 max-w-2xl relative">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by course code or textbook name (e.g. MATH101)"
            className="w-full bg-[#F4FBF7] hover:bg-slate-100/80 focus:bg-white text-[#0B1220] placeholder-slate-400 text-xs sm:text-sm pl-11 pr-11 py-2.5 rounded-full border border-slate-200 focus:border-[#2FB57F] focus:outline-none focus:ring-2 focus:ring-[#2FB57F]/20 transition-all shadow-inner"
          />
          <button
            type="button"
            className="absolute right-3.5 p-1 rounded-full text-slate-400 hover:text-[#2FB57F] hover:bg-[#CDEBDD]/40 transition-colors"
            title="Scan Barcode / ISBN"
          >
            <Barcode className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Right Controls: Notification bell & Profile Avatar */}
      <div className="flex items-center gap-3">
        {/* Notification Bell */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="w-10 h-10 rounded-full bg-[#F4FBF7] hover:bg-[#CDEBDD]/50 border border-slate-200 flex items-center justify-center text-slate-700 transition-colors relative"
            title="Notifications"
          >
            <Bell className="w-4 h-4 text-[#0B1220]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#2FB57F] absolute top-2 right-2 ring-2 ring-white" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-16 shadow-card border border-slate-100 p-4 z-50 text-[#0B1220]">
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
                <span className="text-xs font-bold text-[#0B1220]">Notifications</span>
                <span className="text-[10px] text-[#2FB57F] font-semibold cursor-pointer">Mark all as read</span>
              </div>
              <div className="divide-y divide-slate-100 mt-2 space-y-2">
                <div className="pt-2 text-xs flex gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-[#CDEBDD] text-[#2FB57F] flex items-center justify-center flex-shrink-0 text-xs font-bold">
                    ⇄
                  </div>
                  <div>
                    <p className="font-semibold text-[#0B1220]">Sam D. confirmed pickup time</p>
                    <p className="text-[11px] text-slate-500">Meeting at Library Gate 2 today at 3:00 PM</p>
                    <span className="text-[10px] text-slate-400">10m ago</span>
                  </div>
                </div>
                <div className="pt-2 text-xs flex gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-[#CDEBDD] text-[#2FB57F] flex items-center justify-center flex-shrink-0 text-xs font-bold">
                    📚
                  </div>
                  <div>
                    <p className="font-semibold text-[#0B1220]">New listing in MATH101</p>
                    <p className="text-[11px] text-slate-500">Calculus & Analytical Geometry posted for swap</p>
                    <span className="text-[10px] text-slate-400">1h ago</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Profile Avatar */}
        {currentUser ? (
          <Link
            href="/profile"
            className="w-10 h-10 rounded-full ring-2 ring-[#2FB57F] hover:ring-[#269c6c] transition-all overflow-hidden flex-shrink-0 shadow-sm"
          >
            <img src={currentUser.avatar} alt={currentUser.name} className="w-full h-full object-cover" />
          </Link>
        ) : (
          <Link
            href="/login"
            className="px-4 py-2 text-xs font-bold text-[#0B1220] bg-[#2FB57F] hover:bg-[#269c6c] rounded-full transition-colors shadow-glow-sm flex items-center gap-1.5"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign In</span>
          </Link>
        )}
      </div>
    </header>
  );
}
