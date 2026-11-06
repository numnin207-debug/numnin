'use client';

import React from 'react';
import { X, ShieldCheck, Star, BookOpen, Repeat, DollarSign, LogOut, CheckCircle, Trash2 } from 'lucide-react';
import { User, Book } from '@/lib/types';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  myBooks: Book[];
  onLogout: () => void;
  onDeleteBook: (bookId: string) => void;
  onSelectBook: (book: Book) => void;
}

export default function ProfileModal({
  isOpen,
  onClose,
  currentUser,
  myBooks,
  onLogout,
  onDeleteBook,
  onSelectBook,
}: ProfileModalProps) {
  if (!isOpen || !currentUser) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-emerald-100 p-6 md:p-8 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Profile Header */}
        <div className="flex items-center gap-4 pb-6 border-b border-slate-100">
          <img
            src={currentUser.avatar}
            alt={currentUser.name}
            className="w-16 h-16 rounded-full object-cover ring-4 ring-emerald-100 shadow-md"
          />
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-slate-900">{currentUser.name}</h2>
              {currentUser.isVerified && (
                <span className="flex items-center gap-1 text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> นักศึกษาจริง
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              รหัสนักศึกษา: <span className="font-mono font-bold text-slate-700">{currentUser.studentId}</span>
            </p>
            <p className="text-xs text-slate-500">{currentUser.faculty}</p>
            <p className="text-[11px] text-emerald-700 font-medium">{currentUser.email}</p>
          </div>
        </div>

        {/* Impact & Activity Stats */}
        <div className="grid grid-cols-3 gap-3 my-5">
          <div className="bg-emerald-50/70 p-3 rounded-2xl border border-emerald-100 text-center">
            <div className="text-xl font-black text-emerald-700">{myBooks.length}</div>
            <div className="text-[11px] text-slate-600 font-medium mt-0.5">ประกาศของฉัน</div>
          </div>
          <div className="bg-blue-50/70 p-3 rounded-2xl border border-blue-100 text-center">
            <div className="text-xl font-black text-blue-700">{currentUser.rating} ★</div>
            <div className="text-[11px] text-slate-600 font-medium mt-0.5">คะแนนความน่าเชื่อถือ</div>
          </div>
          <div className="bg-amber-50/70 p-3 rounded-2xl border border-amber-100 text-center">
            <div className="text-xl font-black text-amber-700">~฿1,200</div>
            <div className="text-[11px] text-slate-600 font-medium mt-0.5">ประหยัดค่าตำราสะสม</div>
          </div>
        </div>

        {/* My Listed Books */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">รายการหนังสือที่คุณลงประกาศ</h3>
            <span className="text-xs text-slate-400">{myBooks.length} เล่ม</span>
          </div>

          {myBooks.length > 0 ? (
            <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
              {myBooks.map((book) => (
                <div
                  key={book.id}
                  className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-200 hover:border-emerald-200 transition-colors"
                >
                  <div
                    className="flex items-center gap-3 cursor-pointer flex-1 min-w-0"
                    onClick={() => {
                      onClose();
                      onSelectBook(book);
                    }}
                  >
                    <img
                      src={book.imageUrl}
                      alt={book.title}
                      className="w-10 h-12 rounded object-cover shadow-xs flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">{book.title}</div>
                      <div className="text-[11px] text-slate-500 font-mono">
                        {book.courseCode} • {book.type === 'free' ? 'แจกฟรี' : book.type === 'swap' ? 'แลกเปลี่ยน' : `฿${book.price}`}
                      </div>
                      <span className="text-[10px] font-bold text-emerald-700">
                        {book.status === 'available' ? '● วางขาย/เปิดรับแลก' : '● นัดรับ'}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => onDeleteBook(book.id)}
                    className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-colors ml-2"
                    title="ลบประกาศ"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400 text-center py-4 bg-slate-50 rounded-2xl">
              คุณยังไม่มีรายการหนังสือที่ลงประกาศ
            </p>
          )}
        </div>

        {/* Footer Actions */}
        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
          <button
            onClick={() => {
              onLogout();
              onClose();
            }}
            className="flex items-center gap-1.5 text-xs text-rose-600 hover:text-rose-700 font-semibold py-2 px-3 rounded-xl hover:bg-rose-50 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>ออกจากระบบ / สลับบัญชี</span>
          </button>

          <button
            onClick={onClose}
            className="text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 py-2 px-4 rounded-xl transition-colors"
          >
            ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>
  );
}

