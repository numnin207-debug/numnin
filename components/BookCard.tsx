'use client';

import React from 'react';
import { Book } from '@/lib/types';
import { Repeat, Gift, Tag, MapPin, Heart, BookOpen, ShieldCheck } from 'lucide-react';

interface BookCardProps {
  book: Book;
  onSelect: (book: Book) => void;
  onQuickChat?: (book: Book) => void;
}

export default function BookCard({ book, onSelect, onQuickChat }: BookCardProps) {
  // Calculate savings percentage
  const savingsPercent =
    book.type === 'sale' && book.originalPrice && book.originalPrice > book.price
      ? Math.round(((book.originalPrice - book.price) / book.originalPrice) * 100)
      : null;

  return (
    <div
      onClick={() => onSelect(book)}
      className="group flex flex-col cursor-pointer bg-white rounded-2xl p-2.5 border border-slate-100 hover:border-emerald-200 shadow-sm hover:shadow-md transition-all duration-300 relative"
    >
      {/* Top Floating Badges */}
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-1 items-start">
        {/* Course Code Tag */}
        {book.courseCode && (
          <span className="text-[10px] font-mono font-bold bg-slate-900/80 backdrop-blur-md text-white px-2 py-0.5 rounded-md shadow-sm">
            {book.courseCode}
          </span>
        )}

        {/* Listing Type Badge */}
        {book.type === 'free' && (
          <span className="text-[10px] font-bold bg-amber-500 text-white px-2 py-0.5 rounded-md shadow-sm flex items-center gap-1">
            <Gift className="w-2.5 h-2.5" />
            แจกฟรี
          </span>
        )}
        {book.type === 'swap' && (
          <span className="text-[10px] font-bold bg-blue-600 text-white px-2 py-0.5 rounded-md shadow-sm flex items-center gap-1">
            <Repeat className="w-2.5 h-2.5" />
            แลกเปลี่ยน
          </span>
        )}
        {book.type === 'sale' && savingsPercent && savingsPercent > 0 && (
          <span className="text-[10px] font-bold bg-emerald-600 text-white px-2 py-0.5 rounded-md shadow-sm">
            ลด {savingsPercent}%
          </span>
        )}
      </div>

      {/* Book Cover Image container */}
      <div className="w-full aspect-[2/3] rounded-xl overflow-hidden bg-slate-100 relative mb-2.5 group-hover:scale-[1.02] transition-transform duration-300">
        <img
          src={book.imageUrl}
          alt={book.title}
          className="w-full h-full object-cover object-center shadow-inner"
          loading="lazy"
        />

        {/* Status overlay if not available */}
        {book.status === 'reserved' && (
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center text-white text-xs font-bold">
            กำลังนัดรับ
          </div>
        )}
        {book.status === 'completed' && (
          <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center text-white text-xs font-bold">
            ส่งมอบเรียบร้อย
          </div>
        )}
      </div>

      {/* Book Info */}
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-xs md:text-sm font-bold text-slate-900 line-clamp-1 group-hover:text-emerald-700 transition-colors">
            {book.title}
          </h3>
          <p className="text-[11px] text-slate-500 truncate mt-0.5 font-medium">
            {book.author}
          </p>
        </div>

        {/* Pricing / Swap Details */}
        <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
          {book.type === 'sale' ? (
            <div className="flex items-baseline gap-1.5">
              <span className="font-bold text-slate-900 text-sm">฿{book.price}</span>
              {book.originalPrice > book.price && (
                <span className="text-[11px] text-slate-400 line-through">฿{book.originalPrice}</span>
              )}
            </div>
          ) : book.type === 'swap' ? (
            <div className="text-[11px] font-semibold text-blue-700 truncate max-w-[120px]">
              🔄 {book.exchangeFor ? `แลก: ${book.exchangeFor}` : 'แลกเปลี่ยน'}
            </div>
          ) : (
            <span className="font-bold text-amber-600 text-xs">🎁 ฟรี ฿0</span>
          )}

          {/* Condition tag */}
          <span className="text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
            {book.condition === 'like_new' ? 'ใหม่ 95%+' : book.condition === 'good' ? 'สภาพดี' : 'พอใช้'}
          </span>
        </div>

        {/* Campus Meeting Spot snippet */}
        {book.meetingPoints && book.meetingPoints[0] && (
          <div className="mt-1 flex items-center gap-1 text-[10px] text-slate-400 truncate">
            <MapPin className="w-2.5 h-2.5 flex-shrink-0 text-emerald-600" />
            <span className="truncate">{book.meetingPoints[0]}</span>
          </div>
        )}
      </div>
    </div>
  );
}
