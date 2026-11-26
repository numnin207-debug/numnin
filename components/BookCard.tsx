'use client';

import React from 'react';
import { Book } from '@/lib/types';
import { MessageCircle, Repeat, Sparkles } from 'lucide-react';

interface BookCardProps {
  book: Book;
  onSelect: (book: Book) => void;
  onChatClick?: (book: Book) => void;
}

export default function BookCard({ book, onSelect, onChatClick }: BookCardProps) {
  const getConditionLabel = (condition: string) => {
    switch (condition) {
      case 'like_new':
        return 'ใหม่ 95%+';
      case 'good':
        return 'สภาพดี';
      case 'fair':
        return 'พอใช้';
      default:
        return 'สภาพดี';
    }
  };

  const conditionLabel = getConditionLabel(book.condition);

  return (
    <div
      onClick={() => onSelect(book)}
      className="group bg-white rounded-16 p-3 border border-slate-100 hover:border-bookloop-emerald/40 shadow-soft hover:shadow-card transition-all duration-300 flex flex-col justify-between cursor-pointer relative overflow-hidden"
    >
      <div>
        {/* Cover Container */}
        <div className="w-full aspect-[2/3] rounded-xl overflow-hidden bg-slate-900 relative mb-3 shadow-inner">
          <img
            src={book.imageUrl}
            alt={book.title}
            className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-300"
            loading="lazy"
          />

          {/* Top Floating Badges */}
          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5 items-start z-10">
            {/* Price / Status Badge */}
            {book.type === 'sale' && (
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#2FB57F] text-white shadow-sm font-sans tracking-wide">
                ขาย ฿{book.price || 150}
              </span>
            )}
            {book.type === 'swap' && (
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-600 text-white shadow-sm font-sans tracking-wide flex items-center gap-1">
                <Repeat className="w-3 h-3" /> แลกเปลี่ยน
              </span>
            )}
            {book.type === 'free' && (
              <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-amber-500 text-slate-950 shadow-sm font-sans tracking-wider">
                แจกฟรี
              </span>
            )}
          </div>

          {/* Condition Tag top right */}
          <div className="absolute top-2.5 right-2.5 z-10">
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/95 text-slate-800 backdrop-blur-md shadow-xs">
              {conditionLabel}
            </span>
          </div>

          {/* Course Code Banner on cover bottom */}
          <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between">
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-[#0B1220]/90 text-white backdrop-blur-sm border border-white/10">
              {book.courseCode}
            </span>
            {book.faculty && (
              <span className="text-[9px] font-semibold px-2 py-0.5 rounded-md bg-white/90 text-slate-700 backdrop-blur-sm truncate max-w-[100px]">
                {book.faculty}
              </span>
            )}
          </div>
        </div>

        {/* Title & Author */}
        <div className="space-y-1">
          <h3 className="text-sm font-bold text-[#0B1220] line-clamp-1 group-hover:text-[#2FB57F] transition-colors">
            {book.title}
          </h3>
          <p className="text-xs text-slate-500 truncate">
            {book.author}
          </p>
        </div>

        {/* Seller Info Mini Row */}
        <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <img
              src={book.seller?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80'}
              alt={book.seller?.name || 'Student'}
              className="w-5 h-5 rounded-full object-cover ring-1 ring-[#2FB57F]/40"
            />
            <span className="text-[11px] font-medium text-slate-600 truncate max-w-[110px]">
              {book.seller?.name || 'นักศึกษา ม.รังสิต'}
            </span>
          </div>
          <span className="text-[10px] text-slate-400 font-mono">
            {book.meetingPoints?.[0]?.split(' ')[0] || 'ม.รังสิต'}
          </span>
        </div>
      </div>

      {/* Full-Width "Chat to Pickup" Button */}
      <div className="mt-3">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (onChatClick) {
              onChatClick(book);
            } else {
              onSelect(book);
            }
          }}
          className="w-full py-2 px-3 rounded-xl bg-[#2FB57F] hover:bg-[#269c6c] text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm group-hover:shadow-glow-sm"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          <span>ทักแชทนัดรับหนังสือ</span>
        </button>
      </div>
    </div>
  );
}
