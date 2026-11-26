'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { Book, User } from '@/lib/types';
import { useAuth } from '@/lib/authContext';
import { getBookById, getBooks, updateBookStatus, updateBook } from '@/lib/storage';
import { generateCoverSvgUri } from '@/lib/textbookCovers';
import {
  ArrowLeft,
  Repeat,
  Gift,
  Tag,
  ShieldCheck,
  Star,
  MapPin,
  Building,
  MessageSquare,
  Share2,
  Calendar,
  Sparkles,
  BookOpen,
  DollarSign,
  CheckCircle2,
  Edit3,
  X,
  Save,
} from 'lucide-react';

export default function BookDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { currentUser } = useAuth();
  const [book, setBook] = useState<Book | null>(null);
  const [relatedBooks, setRelatedBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  // Edit Book Modal State (ราคา, ข้อมูล, ประเภท)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editAuthor, setEditAuthor] = useState('');
  const [editType, setEditType] = useState<'sale' | 'swap' | 'free'>('sale');
  const [editPrice, setEditPrice] = useState('0');
  const [editDescription, setEditDescription] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const handleOpenEdit = () => {
    if (!book) return;
    setEditTitle(book.title);
    setEditAuthor(book.author);
    setEditType(book.type);
    setEditPrice(String(book.price || 0));
    setEditDescription(book.description || '');
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!book) return;
    setSavingEdit(true);
    try {
      const parsedPrice = editType === 'sale' ? Math.max(0, Number(editPrice || 0)) : 0;
      const updated = await updateBook(book.id, {
        title: editTitle.trim(),
        author: editAuthor.trim(),
        type: editType,
        price: parsedPrice,
        description: editDescription.trim(),
      });
      if (updated) {
        setBook((prev) => (prev ? { ...prev, ...updated } : prev));
        alert(`✓ บันทึกการแก้ไขราคาและข้อมูลหนังสือเรียบร้อยแล้ว (ราคาใหม่: ฿${parsedPrice})`);
      }
      setIsEditModalOpen(false);
    } catch (err: any) {
      alert(err.message || 'ไม่สามารถแก้ไขข้อมูลได้');
    } finally {
      setSavingEdit(false);
    }
  };

  useEffect(() => {
    async function loadBook() {
      try {
        setLoading(true);
        const found = await getBookById(String(params.id));
        if (found) {
          setBook(found);

          // Load related books from Supabase
          const allBooks = await getBooks();
          setRelatedBooks(allBooks.filter((b: Book) => b.id !== found.id).slice(0, 4));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    if (params.id) {
      loadBook();
    }
  }, [params.id]);

  const handleStartChat = () => {
    if (!book) return;
    if (!currentUser) {
      router.push('/login?reason=chat_required');
      return;
    }
    const sellerName = book.seller?.name || book.author || 'เจ้าของหนังสือ (RSU)';
    const sellerId = book.user_id || book.seller?.id || '';
    router.push(
      `/chat?bookId=${encodeURIComponent(book.id)}&title=${encodeURIComponent(book.title)}&seller=${encodeURIComponent(sellerName)}&sellerId=${encodeURIComponent(sellerId)}`
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080d0b] text-white flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="flex items-center gap-2 text-emerald-400 font-mono text-sm">
            <Sparkles className="w-5 h-5 animate-spin" />
            <span>กำลังโหลดข้อมูลหนังสือ...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="min-h-screen bg-[#080d0b] text-white flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-4 text-center">
          <BookOpen className="w-16 h-16 text-slate-600 mb-3" />
          <h1 className="text-xl font-bold">ไม่พบหนังสือเล่มนี้ในระบบ</h1>
          <p className="text-xs text-slate-400 mt-1">หนังสืออาจถูกลบหรือการส่งมอบเสร็จสิ้นแล้ว</p>
          <Link
            href="/"
            className="mt-4 px-4 py-2 bg-emerald-500 text-slate-950 font-bold rounded-xl text-xs"
          >
            กลับสู่หน้าร้านหนังสือ
          </Link>
        </div>
      </div>
    );
  }

  const savingsPercent =
    book.type === 'sale' && book.originalPrice && book.originalPrice > book.price
      ? Math.round(((book.originalPrice - book.price) / book.originalPrice) * 100)
      : null;

  return (
    <div className="min-h-screen bg-[#080d0b] text-slate-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
        {/* Breadcrumb / Back button */}
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>กลับสู่หน้ารวมหนังสือ</span>
          </Link>
          <span className="text-xs font-mono text-slate-500">
            {book.courseCode} • {book.category}
          </span>
        </div>

        {/* Main Book Hero Section */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 bg-[#101713] rounded-3xl border border-emerald-900/60 p-6 sm:p-8 shadow-2xl">
          {/* Left Column: Book Cover Image */}
          <div className="md:col-span-5 flex flex-col items-center">
            <div className="w-full max-w-sm aspect-[2/3] rounded-2xl overflow-hidden bg-[#0d1410] border border-emerald-900/40 shadow-glow-sm relative group">
              <img
                src={book.imageUrl}
                alt={book.title}
                onError={(e) => {
                  const img = e.currentTarget;
                  if (!img.dataset.fallbackApplied) {
                    img.dataset.fallbackApplied = 'true';
                    img.src = generateCoverSvgUri(book.courseCode || 'DIT205');
                  }
                }}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute top-3 left-3 flex flex-col gap-1.5 items-start">
                <span className="text-xs font-mono font-bold bg-slate-950/90 text-white px-2.5 py-1 rounded-md border border-slate-800 shadow-sm">
                  {book.courseCode}
                </span>
                {book.type === 'free' && (
                  <span className="text-xs font-bold bg-amber-500 text-slate-950 px-2.5 py-1 rounded-md shadow-sm flex items-center gap-1">
                    <Gift className="w-3 h-3" /> แจกฟรี
                  </span>
                )}
                {book.type === 'swap' && (
                  <span className="text-xs font-bold bg-blue-500 text-white px-2.5 py-1 rounded-md shadow-sm flex items-center gap-1">
                    <Repeat className="w-3 h-3" /> แลกเปลี่ยน
                  </span>
                )}
                {savingsPercent && (
                  <span className="text-xs font-bold bg-emerald-500 text-slate-950 px-2.5 py-1 rounded-md shadow-sm">
                    ลด {savingsPercent}%
                  </span>
                )}
              </div>
            </div>

            <div className="w-full mt-4 flex items-center justify-between text-xs text-slate-400 px-2">
              <span>เข้าชมแล้ว {book.views} ครั้ง</span>
              <span>สถานะ: {book.status === 'available' ? 'พร้อมส่งต่อ' : 'อยู่ระหว่างนัดรับ'}</span>
            </div>
          </div>

          {/* Right Column: Book Details & Actions */}
          <div className="md:col-span-7 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="text-xs font-semibold bg-emerald-950 text-emerald-300 border border-emerald-800/80 px-2.5 py-0.5 rounded-full">
                    {book.faculty}
                  </span>
                  <span className="text-xs font-semibold bg-[#18231e] text-slate-300 border border-slate-700 px-2.5 py-0.5 rounded-full">
                    สภาพ: {book.condition === 'like_new' ? 'ใหม่มาก (95%+)' : book.condition === 'good' ? 'สภาพดี (80%+)' : 'ปานกลาง'}
                  </span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  {book.title}
                </h1>
                <p className="text-sm text-slate-400 mt-1 font-medium">โดย {book.author}</p>
                {book.courseName && (
                  <p className="text-xs text-emerald-400 font-mono mt-0.5">
                    สำหรับวิชา: {book.courseName} ({book.courseCode})
                  </p>
                )}
              </div>

              {/* Price / Swap Box */}
              <div className="p-4 rounded-2xl bg-[#090f0c] border border-emerald-900/60 flex items-center justify-between">
                {book.type === 'sale' ? (
                  <div>
                    <div className="text-[11px] text-slate-400 font-medium">ราคาสำหรับนักศึกษา:</div>
                    <div className="flex items-baseline gap-2.5 mt-0.5">
                      <span className="text-3xl font-black text-emerald-400">฿{book.price}</span>
                      {book.originalPrice > book.price && (
                        <span className="text-sm text-slate-500 line-through">
                          ราคาปก ฿{book.originalPrice}
                        </span>
                      )}
                    </div>
                  </div>
                ) : book.type === 'swap' ? (
                  <div>
                    <div className="text-[11px] text-blue-400 font-bold uppercase tracking-wider">
                      🔄 ความประสงค์ในการแลกเปลี่ยน:
                    </div>
                    <div className="text-base font-bold text-white mt-1">
                      {book.exchangeFor || 'ต้องการแลกกับหนังสือเรียนที่เกี่ยวข้อง'}
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="text-[11px] text-amber-400 font-bold">🎁 ส่งต่อฟรีให้น้องๆ ในมหาวิทยาลัย:</div>
                    <div className="text-3xl font-black text-amber-400 mt-0.5">ฟรี ฿0</div>
                  </div>
                )}

                {savingsPercent && (
                  <div className="text-right">
                    <span className="text-xs font-bold text-emerald-400 bg-emerald-950/80 border border-emerald-800/80 px-3 py-1.5 rounded-xl block">
                      ประหยัด {savingsPercent}%
                    </span>
                    <span className="text-[10px] text-slate-500 mt-1 block">จากราคาหนังสือใหม่</span>
                  </div>
                )}
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                  รายละเอียดและสภาพหนังสือ
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed bg-[#0c120f] p-4 rounded-2xl border border-emerald-950 whitespace-pre-line">
                  {book.description || 'ไม่มีรายละเอียดเพิ่มเติม'}
                </p>
              </div>

              {/* Campus Meeting Spots */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                  <span>จุดนัดรับที่แนะนำภายในมหาวิทยาลัย:</span>
                </h3>
                <div className="flex flex-wrap gap-2">
                  {book.meetingPoints.map((spot, i) => (
                    <span
                      key={i}
                      className="text-xs font-medium bg-[#141e18] text-emerald-300 border border-emerald-900/60 px-3 py-1.5 rounded-xl flex items-center gap-1.5"
                    >
                      <Building className="w-3.5 h-3.5 text-emerald-400" />
                      {spot}
                    </span>
                  ))}
                </div>
              </div>

              {/* Seller Information */}
              <div className="p-4 rounded-2xl bg-[#0d1410] border border-emerald-900/60 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img
                    src={book.seller?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'}
                    alt="Seller"
                    className="w-12 h-12 rounded-xl object-cover ring-2 ring-emerald-500/40"
                  />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-sm text-white">{book.seller?.name || book.author}</span>
                      <span className="text-[10px] font-bold bg-emerald-950 text-emerald-400 border border-emerald-800/80 px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                        <ShieldCheck className="w-3 h-3" /> นักศึกษาจริง
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">
                      {book.seller?.email ? book.seller.email : (book.seller?.studentId ? `รหัส ${book.seller.studentId}` : 'นักศึกษา ม.รังสิต')} • {book.seller?.faculty || book.faculty}
                    </p>
                    <div className="flex items-center gap-1 text-[11px] text-amber-400 font-bold mt-0.5">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      <span>{book.seller?.rating || 5.0}</span>
                      <span className="text-slate-500 font-normal">({book.seller?.reviewsCount || 10} รีวิว)</span>
                    </div>
                  </div>
                </div>

                <div className="text-right text-[11px] text-slate-400">
                  <div>สถาบัน: {book.campus}</div>
                  <div className="text-emerald-400 font-medium">ยืนยันอีเมลสถาบันแล้ว</div>
                </div>
              </div>
            </div>

            {/* CTA: Chat & Schedule Meetup / Delivery Confirmation / Edit Price */}
            <div className="pt-2 space-y-2">
              {book.status === 'swapped' || book.status === 'completed' ? (
                <div className="w-full py-3 px-4 rounded-2xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 font-bold text-center flex items-center justify-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <span>รายการนี้ส่งมอบแล้ว / แลกเปลี่ยนสำเร็จเรียบร้อย</span>
                </div>
              ) : currentUser &&
                (currentUser.role === 'admin' ||
                  currentUser.id === book.sellerId ||
                  currentUser.id === book.user_id ||
                  book.sellerId === 'user-me' ||
                  (book.seller && (book.seller.id === currentUser.id || book.seller.email === currentUser.email))) ? (
                <div className="space-y-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleOpenEdit}
                      className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 px-4 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 text-xs border border-blue-400/30"
                    >
                      <Edit3 className="w-4 h-4" />
                      <span>แก้ไขราคา / ข้อมูลประกาศ</span>
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (
                          confirm(
                            `คุณต้องการยืนยันว่าการส่งมอบ/แลกเปลี่ยนหนังสือ "${book.title}" สำเร็จเรียบร้อยแล้วใช่หรือไม่?\n\n(สถานะจะเปลี่ยนเป็น 'ส่งมอบแล้ว / แลกเปลี่ยนสำเร็จ' และนำออกจากชั้นวางหน้าหลัก)`
                          )
                        ) {
                          await updateBookStatus(book.id, 'swapped');
                          setBook((prev) => (prev ? { ...prev, status: 'swapped' } : null));
                          alert('🎉 บันทึกสถานะส่งมอบสำเร็จเรียบร้อยแล้ว');
                        }
                      }}
                      className="w-full bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-white font-bold py-2.5 px-4 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 text-xs border border-emerald-400/30"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>ยืนยันส่งมอบสำเร็จ</span>
                    </button>
                  </div>
                </div>
              ) : null}

              <button
                onClick={handleStartChat}
                className="w-full bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-extrabold py-3.5 px-6 rounded-2xl shadow-glow-sm hover:shadow-glow-green transition-all flex items-center justify-center gap-2 text-sm"
              >
                <MessageSquare className="w-5 h-5" />
                <span>ส่งข้อความแชต / ตกลงนัดรับเล่มนี้ในมหาวิทยาลัย</span>
              </button>
            </div>
          </div>
        </div>

        {/* Related Books in same subject/faculty */}
        {relatedBooks.length > 0 && (
          <div className="space-y-4 pt-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span>หนังสือและตำราอื่นๆ ในคณะ/หมวดเดียวกัน</span>
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {relatedBooks.map((b) => (
                <Link
                  key={b.id}
                  href={`/books/${b.id}`}
                  className="p-3 bg-[#101713] rounded-2xl border border-emerald-900/40 hover:border-emerald-500 transition-all flex flex-col group"
                >
                  <div className="aspect-[2/3] rounded-xl overflow-hidden bg-slate-900 mb-2">
                    <img src={b.imageUrl} alt={b.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  </div>
                  <div className="text-xs font-bold text-white truncate">{b.title}</div>
                  <div className="text-[11px] text-slate-400 truncate">{b.author}</div>
                  <div className="mt-1 text-xs font-mono font-bold text-emerald-400">
                    {b.type === 'free' ? 'แจกฟรี' : b.type === 'swap' ? 'แลกเปลี่ยน' : `฿${b.price}`}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
        {/* Modal แก้ไขประกาศและราคาหนังสือ (สำหรับเจ้าของโพสต์) */}
        {isEditModalOpen && book && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
            onClick={() => setIsEditModalOpen(false)}
          >
            <div
              className="bg-[#121c17] rounded-3xl max-w-md w-full p-6 shadow-2xl border border-emerald-800 text-white animate-scaleUp"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-emerald-900/60">
                <div className="flex items-center gap-2">
                  <Edit3 className="w-5 h-5 text-emerald-400" />
                  <h3 className="text-base font-bold text-white">แก้ไขประกาศและราคาหนังสือ</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveEdit} className="space-y-3.5 text-xs">
                <div>
                  <label className="block font-bold text-slate-200 mb-1">ชื่อหนังสือ</label>
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-900/80 bg-[#0a100d] text-white focus:outline-none focus:border-emerald-400"
                    required
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-200 mb-1">ผู้แต่ง</label>
                  <input
                    type="text"
                    value={editAuthor}
                    onChange={(e) => setEditAuthor(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-900/80 bg-[#0a100d] text-white focus:outline-none focus:border-emerald-400"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-200 mb-1">รูปแบบการส่งต่อ</label>
                    <select
                      value={editType}
                      onChange={(e: any) => setEditType(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-emerald-900/80 bg-[#0a100d] text-white focus:outline-none focus:border-emerald-400 font-medium"
                    >
                      <option value="sale">ขาย (Buy/Sell)</option>
                      <option value="swap">แลกเปลี่ยน (Swap)</option>
                      <option value="free">แจกฟรี (Free)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-emerald-300 mb-1">
                      ราคาขาย (บาท) {editType !== 'sale' && '(ฟรี/แลก)'}
                    </label>
                    <input
                      type="number"
                      min="0"
                      disabled={editType !== 'sale'}
                      value={editPrice}
                      onChange={(e) => setEditPrice(e.target.value)}
                      placeholder="ระบุราคา เช่น 150"
                      className="w-full px-3 py-2.5 rounded-xl border border-emerald-900/80 bg-[#0a100d] text-white disabled:bg-slate-900/50 disabled:text-slate-500 focus:outline-none focus:border-emerald-400 font-bold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-200 mb-1">รายละเอียดและสภาพหนังสือ</label>
                  <textarea
                    rows={3}
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-emerald-900/80 bg-[#0a100d] text-white focus:outline-none focus:border-emerald-400"
                    placeholder="ระบุสภาพหนังสือ เช่น สภาพดี มีไฮไลต์นิดหน่อย..."
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-emerald-900/60">
                  <button
                    type="button"
                    onClick={() => setIsEditModalOpen(false)}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold"
                  >
                    ยกเลิก
                  </button>
                  <button
                    type="submit"
                    disabled={savingEdit}
                    className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold flex items-center gap-1.5 shadow-md disabled:opacity-50"
                  >
                    <Save className="w-4 h-4" />
                    <span>{savingEdit ? 'กำลังบันทึก...' : 'บันทึกราคาใหม่'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

