'use client';

import React from 'react';
import { Book, User } from '@/lib/types';
import {
  X,
  MapPin,
  Repeat,
  Gift,
  Tag,
  ShieldCheck,
  Star,
  MessageSquare,
  CheckCircle,
  Trash2,
  Share2,
  Calendar,
  Building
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-emerald-100 flex flex-col relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-6 md:p-8 space-y-6">
          {/* Top Main Section: Image & Key Info */}
          <div className="flex flex-col sm:flex-row gap-6">
            {/* Book Cover */}
            <div className="w-full sm:w-48 aspect-[2/3] rounded-2xl overflow-hidden bg-slate-100 shadow-md flex-shrink-0 relative">
              <img src={book.imageUrl} alt={book.title} className="w-full h-full object-cover" />
              {book.status === 'reserved' && (
                <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center text-white text-xs font-bold">
                  กำลังนัดรับ
                </div>
              )}
            </div>

            {/* Book Header Meta */}
            <div className="flex-1 flex flex-col justify-between">
              <div>
                {/* Badges Row */}
                <div className="flex flex-wrap items-center gap-1.5 mb-2">
                  <span className="text-xs font-mono font-bold bg-slate-900 text-white px-2.5 py-0.5 rounded-lg">
                    {book.courseCode}
                  </span>
                  <span className="text-xs font-semibold bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-lg">
                    {book.category}
                  </span>
                  {book.type === 'sale' && (
                    <span className="text-xs font-bold bg-emerald-600 text-white px-2.5 py-0.5 rounded-lg">
                      ซื้อขายมือสอง
                    </span>
                  )}
                  {book.type === 'swap' && (
                    <span className="text-xs font-bold bg-blue-600 text-white px-2.5 py-0.5 rounded-lg flex items-center gap-1">
                      <Repeat className="w-3 h-3" /> แลกเปลี่ยน
                    </span>
                  )}
                  {book.type === 'free' && (
                    <span className="text-xs font-bold bg-amber-500 text-white px-2.5 py-0.5 rounded-lg flex items-center gap-1">
                      <Gift className="w-3 h-3" /> แจกฟรี
                    </span>
                  )}
                </div>

                <h1 className="text-xl md:text-2xl font-bold text-slate-900 leading-tight">
                  {book.title}
                </h1>
                <p className="text-sm text-slate-500 mt-1 font-medium">โดย {book.author}</p>
                {book.courseName && (
                  <p className="text-xs text-slate-600 mt-1">รายวิชา: {book.courseName}</p>
                )}
                <p className="text-xs text-slate-400 mt-0.5">{book.faculty}</p>
              </div>

              {/* Price / Trade Box */}
              <div className="mt-4 p-4 rounded-2xl bg-emerald-50/70 border border-emerald-100">
                {book.type === 'sale' ? (
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs text-slate-500 font-medium">ราคาพิเศษสำหรับนักศึกษา</div>
                      <div className="flex items-baseline gap-2 mt-0.5">
                        <span className="text-2xl font-extrabold text-emerald-700">฿{book.price}</span>
                        {book.originalPrice > book.price && (
                          <span className="text-sm text-slate-400 line-through">
                            ราคาปก ฿{book.originalPrice}
                          </span>
                        )}
                      </div>
                    </div>
                    {savingsPercent && (
                      <span className="text-xs font-bold bg-emerald-600 text-white px-3 py-1 rounded-full shadow-sm">
                        ประหยัด {savingsPercent}%
                      </span>
                    )}
                  </div>
                ) : book.type === 'swap' ? (
                  <div>
                    <div className="text-xs font-semibold text-blue-700 uppercase tracking-wide">
                      เงื่อนไขการแลกเปลี่ยน
                    </div>
                    <div className="text-sm font-bold text-slate-800 mt-1">
                      🔄 ต้องการแลกกับ: {book.exchangeFor || 'หนังสือเรียนที่เกี่ยวข้องหรือหมวดเดียวกัน'}
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="text-xs font-semibold text-amber-700">ส่งต่อฟรีสำหรับเพื่อนๆ นักศึกษา</div>
                    <div className="text-2xl font-extrabold text-amber-600 mt-0.5">ฟรี ฿0</div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Details & Description */}
          <div className="space-y-3 pt-2">
            <h3 className="text-sm font-bold text-slate-800">รายละเอียดและสภาพหนังสือ</h3>
            <div className="flex items-center gap-4 text-xs text-slate-600">
              <span className="flex items-center gap-1 bg-slate-100 px-2.5 py-1 rounded-lg">
                สภาพ: <strong>{book.condition === 'like_new' ? 'ใหม่มาก (95%+)' : book.condition === 'good' ? 'สภาพดี (80%+)' : 'ปานกลางมีไฮไลท์'}</strong>
              </span>
              <span className="flex items-center gap-1 bg-slate-100 px-2.5 py-1 rounded-lg">
                สถาบัน: <strong>{book.campus}</strong>
              </span>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100 whitespace-pre-line">
              {book.description || 'ไม่มีรายละเอียดเพิ่มเติม'}
            </p>
          </div>

          {/* Campus Meeting Points (REQ 04 / Executive summary) */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-emerald-600" />
              จุดนัดรับหนังสือแนะนำภายในมหาวิทยาลัย
            </h3>
            <div className="flex flex-wrap gap-2">
              {book.meetingPoints.map((point, idx) => (
                <span
                  key={idx}
                  className="text-xs font-medium bg-[#eaf4ee] text-emerald-900 border border-emerald-200/80 px-3 py-1.5 rounded-xl flex items-center gap-1.5"
                >
                  <Building className="w-3.5 h-3.5 text-emerald-700" />
                  {point}
                </span>
              ))}
            </div>
          </div>

          {/* Seller Profile Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img
                src={book.seller?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'}
                alt={book.seller?.name || 'Seller'}
                className="w-12 h-12 rounded-full object-cover ring-2 ring-emerald-200"
              />
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-slate-900 text-sm">{book.seller?.name || 'นักศึกษาผู้ลงประกาศ'}</span>
                  {book.seller?.isVerified && (
                    <span className="flex items-center gap-0.5 text-[10px] font-bold bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded-full" title="ยืนยันด้วยอีเมลมหาวิทยาลัยแล้ว">
                      <ShieldCheck className="w-3 h-3 text-emerald-600" /> นักศึกษาจริง
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  รหัส {book.seller?.studentId} • {book.seller?.faculty || 'มหาวิทยาลัยรังสิต'}
                </div>
                <div className="flex items-center gap-1 text-[11px] text-amber-500 font-bold mt-0.5">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span>{book.seller?.rating || 5.0}</span>
                  <span className="text-slate-400 font-normal">({book.seller?.reviewsCount || 10} รีวิว)</span>
                </div>
              </div>
            </div>

            {/* Quick contact */}
            <div className="text-right text-xs text-slate-500">
              <div>สังกัด: {book.campus}</div>
              <div className="text-[11px] text-emerald-700 font-medium mt-1">ยืนยันอีเมลสถาบันเรียบร้อย</div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            {!isOwner ? (
              <button
                onClick={() => onStartChat(book)}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 px-6 rounded-2xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <MessageSquare className="w-5 h-5" />
                <span>ส่งข้อความแชต / ตกลงนัดรับเล่มนี้</span>
              </button>
            ) : (
              <div className="w-full flex flex-wrap items-center justify-between gap-2 bg-slate-50 p-3 rounded-2xl border border-slate-200">
                <span className="text-xs font-semibold text-slate-700">คุณเป็นเจ้าของประกาศนี้:</span>
                <div className="flex items-center gap-2">
                  {book.status === 'available' ? (
                    <button
                      onClick={() => onUpdateStatus(book.id, 'reserved')}
                      className="px-3 py-1.5 text-xs font-bold rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
                    >
                      เปลี่ยนเป็น &quot;กำลังนัดรับ&quot;
                    </button>
                  ) : book.status === 'reserved' ? (
                    <button
                      onClick={() => onUpdateStatus(book.id, 'completed')}
                      className="px-3 py-1.5 text-xs font-bold rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors"
                    >
                      เสร็จสิ้นการส่งมอบแล้ว
                    </button>
                  ) : null}

                  <button
                    onClick={() => onDeleteBook(book.id)}
                    className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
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
