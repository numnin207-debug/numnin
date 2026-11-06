'use client';

import React from 'react';
import Link from 'next/link';
import { Book } from '@/lib/types';
import { Repeat, Gift, MapPin, Sparkles } from 'lucide-react';

interface BookCardProps {
  book: Book;
  onSelect: (book: Book) => void;
}

export default function BookCard({ book, onSelect }: BookCardProps) {
  const savingsPercent =
    book.type === 'sale' && book.originalPrice && book.originalPrice > book.price
      ? Math.round(((book.originalPrice - book.price) / book.originalPrice) * 100)
      : null;

  return (
    <div
      onClick={() => onSelect(book)}
      className="group flex flex-col cursor-pointer bg-[#101713] rounded-2xl p-2.5 border border-emerald-900/40 hover:border-emerald-500/80 hover:bg-[#131d17] shadow-lg hover:shadow-glow-sm transition-all duration-300 relative overflow-hidden"
    >
      {/* Top Floating Badges */}
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-1 items-start">
        {book.courseCode && (
          <span className="text-[10px] font-mono font-bold bg-[#070b09]/90 backdrop-blur-md text-emerald-400 border border-emerald-900/80 px-2 py-0.5 rounded-md shadow-sm">
            {book.courseCode}
          </span>
        )}

        {book.type === 'free' && (
          <span className="text-[10px] font-bold bg-amber-500 text-slate-950 px-2 py-0.5 rounded-md shadow-sm flex items-center gap-1">
            <Gift className="w-2.5 h-2.5" />
            แจกฟรี
          </span>
        )}
        {book.type === 'swap' && (
          <span className="text-[10px] font-bold bg-blue-500 text-white px-2 py-0.5 rounded-md shadow-sm flex items-center gap-1">
            <Repeat className="w-2.5 h-2.5" />
            แลกเปลี่ยน
          </span>
        )}
        {book.type === 'sale' && savingsPercent && savingsPercent > 0 && (
          <span className="text-[10px] font-bold bg-emerald-500 text-slate-950 px-2 py-0.5 rounded-md shadow-sm">
            ลด {savingsPercent}%
          </span>
        )}
      </div>

      {/* Book Cover Image Container */}
      <div className="w-full aspect-[2/3] rounded-xl overflow-hidden bg-[#070b09] relative mb-2.5 group-hover:scale-[1.03] transition-transform duration-300">
        <img
          src={book.imageUrl}
          alt={book.title}
          className="w-full h-full object-cover object-center shadow-inner"
          loading="lazy"
        />

        {book.status === 'reserved' && (
          <div className="absolute inset-0 bg-[#070b09]/80 backdrop-blur-xs flex items-center justify-center text-emerald-400 text-xs font-bold font-mono">
            ● กำลังนัดรับ
          </div>
        )}
      </div>

      {/* Book Info */}
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-xs md:text-sm font-bold text-white line-clamp-1 group-hover:text-emerald-400 transition-colors">
            {book.title}
          </h3>
          <p className="text-[11px] text-slate-400 truncate mt-0.5 font-medium">
            {book.author}
          </p>
        </div>

        {/* Pricing / Swap Details */}
        <div className="mt-2 pt-2 border-t border-emerald-950/80 flex items-center justify-between text-xs">
          {book.type === 'sale' ? (
            <div className="flex items-baseline gap-1.5">
              <span className="font-extrabold text-emerald-400 text-sm">฿{book.price}</span>
              {book.originalPrice > book.price && (
                <span className="text-[10px] text-slate-500 line-through">฿{book.originalPrice}</span>
              )}
            </div>
          ) : book.type === 'swap' ? (
            <div className="text-[11px] font-semibold text-blue-400 truncate max-w-[120px]">
              🔄 {book.exchangeFor ? `แลก: ${book.exchangeFor}` : 'แลกเปลี่ยน'}
            </div>
          ) : (
            <span className="font-bold text-amber-400 text-xs">🎁 ฟรี ฿0</span>
          )}

          <span className="text-[10px] text-slate-400 bg-[#090f0c] px-1.5 py-0.5 rounded border border-emerald-950">
            {book.condition === 'like_new' ? 'ใหม่ 95%+' : book.condition === 'good' ? 'สภาพดี' : 'พอใช้'}
          </span>
        </div>

        {book.meetingPoints && book.meetingPoints[0] && (
          <div className="mt-1 flex items-center gap-1 text-[10px] text-slate-400 truncate">
            <MapPin className="w-2.5 h-2.5 flex-shrink-0 text-emerald-400" />
            <span className="truncate">{book.meetingPoints[0]}</span>
          </div>
        )}
      </div>
    </div>
  );
}
