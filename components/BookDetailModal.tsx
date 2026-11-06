'use client';

import React from 'react';
import Link from 'next/link';
import { Book, User } from '@/lib/types';
import {
  X,
  MapPin,
  Repeat,
  Gift,
  ShieldCheck,
  Star,
  MessageSquare,
  CheckCircle,
  Trash2,
  Building,
  ExternalLink
} from 'lucide-react';

interface BookDetailModalProps {
  book: Book | null;
  currentUser: User | null;
  onClose: () => void;
  onStartChat: (book: Book) => void;
  onUpdateStatus: (bookId: string, status: Book['status']) => void;
  onDeleteBook: (bookId: string) => void;
}

export default function BookDetailModal({
  book,
  currentUser,
  onClose,
  onStartChat,
  onUpdateStatus,
  onDeleteBook,
}: BookDetailModalProps) {
  if (!book) return null;

  const isOwner = currentUser?.id === book.sellerId;
  const savingsPercent =
    book.type === 'sale' && book.originalPrice && book.originalPrice > book.price
      ? Math.round(((book.originalPrice - book.price) / book.originalPrice) * 100)
      : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="bg-[#101713] rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-emerald-900/80 flex flex-col relative text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-[#18231e] hover:bg-[#203028] text-slate-300 flex items-center justify-center transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-6 md:p-8 space-y-6">
          {/* Top Main Section */}
          <div className="flex flex-col sm:flex-row gap-6">
            <div className="w-full sm:w-48 aspect-[2/3] rounded-2xl overflow-hidden bg-[#070b09] border border-emerald-900/60 flex-shrink-0 relative shadow-glow-sm">
              <img src={book.imageUrl} alt={book.title} className="w-full h-full object-cover" />
              {book.status === 'reserved' && (
                <div className="absolute inset-0 bg-[#070b09]/80 backdrop-blur-xs flex items-center justify-center text-emerald-400 text-xs font-bold font-mono">
                  ● กำลังนัดรับ
                </div>
              )}
            </div>

            <div className="flex-1 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-1.5 mb-2">
                  <span className="text-xs font-mono font-bold bg-slate-950 text-emerald-400 border border-emerald-900 px-2.5 py-0.5 rounded-lg">
                    {book.courseCode}
                  </span>
                  <span className="text-xs font-semibold bg-emerald-950 text-emerald-300 border border-emerald-800 px-2.5 py-0.5 rounded-lg">
                    {book.category}
                  </span>
                  {book.type === 'sale' && (
                    <span className="text-xs font-bold bg-emerald-500 text-slate-950 px-2.5 py-0.5 rounded-lg shadow-sm">
                      ซื้อขายมือสอง
                    </span>
                  )}
                  {book.type === 'swap' && (
                    <span className="text-xs font-bold bg-blue-500 text-white px-2.5 py-0.5 rounded-lg flex items-center gap-1">
                      <Repeat className="w-3 h-3" /> แลกเปลี่ยน
                    </span>
                  )}
                  {book.type === 'free' && (
                    <span className="text-xs font-bold bg-amber-500 text-slate-950 px-2.5 py-0.5 rounded-lg flex items-center gap-1">
                      <Gift className="w-3 h-3" /> แจกฟรี
                    </span>
                  )}
                </div>

                <h1 className="text-xl md:text-2xl font-black text-white leading-tight">
                  {book.title}
                </h1>
                <p className="text-sm text-slate-400 mt-1 font-medium">โดย {book.author}</p>
                {book.courseName && (
                  <p className="text-xs text-emerald-400 font-mono mt-1">รายวิชา: {book.courseName}</p>
                )}
                <p className="text-xs text-slate-500 mt-0.5">{book.faculty}</p>
              </div>

              {/* Price / Trade Box */}
              <div className="mt-4 p-4 rounded-2xl bg-[#090f0c] border border-emerald-900/60">
                {book.type === 'sale' ? (
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[11px] text-slate-400">ราคาพิเศษสำหรับนักศึกษา</div>
                      <div className="flex items-baseline gap-2 mt-0.5">
                        <span className="text-2xl font-black text-emerald-400">฿{book.price}</span>
                        {book.originalPrice > book.price && (
                          <span className="text-xs text-slate-500 line-through">
                            ราคาปก ฿{book.originalPrice}
                          </span>
                        )}
                      </div>
                    </div>
                    {savingsPercent && (
                      <span className="text-xs font-bold bg-emerald-500 text-slate-950 px-3 py-1 rounded-full shadow-glow-sm">
                        ประหยัด {savingsPercent}%
                      </span>
                    )}
                  </div>
                ) : book.type === 'swap' ? (
                  <div>
                    <div className="text-xs font-bold text-blue-400 uppercase tracking-wide">
                      เงื่อนไขการแลกเปลี่ยน
                    </div>
                    <div className="text-sm font-bold text-white mt-1">
                      🔄 {book.exchangeFor || 'แลกหนังสือเรียน'}
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="text-xs font-bold text-amber-400">ส่งต่อฟรีสำหรับเพื่อนๆ นักศึกษา</div>
                    <div className="text-2xl font-black text-amber-400 mt-0.5">ฟรี ฿0</div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Details & Description */}
          <div className="space-y-2 pt-2">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              สภาพหนังสือและรายละเอียด
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed bg-[#0a0f0d] p-4 rounded-2xl border border-emerald-950 whitespace-pre-line">
              {book.description || 'ไม่มีรายละเอียดเพิ่มเติม'}
            </p>
          </div>

          {/* Campus Meeting Points */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-400" />
              <span>จุดนัดรับแนะนำภายในมหาวิทยาลัย</span>
            </h3>
            <div className="flex flex-wrap gap-2">
              {book.meetingPoints.map((point, idx) => (
                <span
                  key={idx}
                  className="text-xs font-medium bg-[#141e18] text-emerald-300 border border-emerald-900/60 px-3 py-1.5 rounded-xl flex items-center gap-1.5"
                >
                  <Building className="w-3.5 h-3.5 text-emerald-400" />
                  {point}
                </span>
              ))}
            </div>
          </div>

          {/* Seller Profile Card */}
          <div className="bg-[#0a0f0d] rounded-2xl border border-emerald-900/60 p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img
                src={book.seller?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'}
                alt="Seller"
                className="w-12 h-12 rounded-xl object-cover ring-2 ring-emerald-500/40"
              />
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-white text-sm">{book.seller?.name}</span>
                  {book.seller?.isVerified && (
                    <span className="flex items-center gap-0.5 text-[10px] font-bold bg-emerald-950 text-emerald-400 border border-emerald-800 px-1.5 py-0.5 rounded-full">
                      <ShieldCheck className="w-3 h-3" /> นักศึกษาจริง
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-400 mt-0.5">
                  รหัส {book.seller?.studentId} • {book.seller?.faculty}
                </div>
                <div className="flex items-center gap-1 text-[11px] text-amber-400 font-bold mt-0.5">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  <span>{book.seller?.rating || 5.0}</span>
                  <span className="text-slate-500 font-normal">({book.seller?.reviewsCount || 10} รีวิว)</span>
                </div>
              </div>
            </div>

            <Link
              href={`/books/${book.id}`}
              className="text-xs text-emerald-400 hover:underline flex items-center gap-1"
            >
              <span>เปิดหน้าเต็ม</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            {!isOwner ? (
              <button
                onClick={() => onStartChat(book)}
                className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black py-3.5 px-6 rounded-2xl shadow-glow-sm hover:shadow-glow-green transition-all flex items-center justify-center gap-2 text-sm"
              >
                <MessageSquare className="w-5 h-5" />
                <span>ส่งข้อความแชต / ตกลงนัดรับเล่มนี้</span>
              </button>
            ) : (
              <div className="w-full flex flex-wrap items-center justify-between gap-2 bg-[#090f0c] p-3 rounded-2xl border border-emerald-950">
                <span className="text-xs font-semibold text-slate-300">คุณเป็นเจ้าของประกาศนี้:</span>
                <div className="flex items-center gap-2">
                  {book.status === 'available' ? (
                    <button
                      onClick={() => onUpdateStatus(book.id, 'reserved')}
                      className="px-3 py-1.5 text-xs font-bold rounded-xl bg-blue-950 text-blue-300 border border-blue-800 hover:bg-blue-900 transition-colors"
                    >
                      เปลี่ยนเป็น &quot;กำลังนัดรับ&quot;
                    </button>
                  ) : book.status === 'reserved' ? (
                    <button
                      onClick={() => onUpdateStatus(book.id, 'completed')}
                      className="px-3 py-1.5 text-xs font-bold rounded-xl bg-emerald-950 text-emerald-300 border border-emerald-800 hover:bg-emerald-900 transition-colors"
                    >
                      เสร็จสิ้นการส่งมอบแล้ว
                    </button>
                  ) : null}

                  <button
                    onClick={() => onDeleteBook(book.id)}
                    className="p-2 text-rose-400 hover:bg-rose-950 rounded-xl transition-colors"
                    title="ลบประกาศ"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
