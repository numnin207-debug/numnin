'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/lib/authContext';
import { FACULTIES, CATEGORIES, MEETING_SPOTS } from '@/lib/mockData';
import { ListingType, BookCondition } from '@/lib/types';
import { createBook, uploadBookCover, validateCoverFile } from '@/lib/storage';
import { supabase } from '@/lib/supabase';
import {
  ArrowLeft,
  Plus,
  Sparkles,
  Upload,
  Repeat,
  Gift,
  DollarSign,
  MapPin,
  Building,
  CheckCircle
} from 'lucide-react';

const PRESET_COVERS = [
  { label: 'ตำราวิชาการ / IT', url: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80' },
  { label: 'มนุษยศาสตร์และสังคมศาสตร์', url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80' },
  { label: 'บริหาร / ธุรกิจ', url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=600&q=80' },
  { label: 'วิชาศึกษาทั่วไป (RSU Gen-Ed)', url: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&w=600&q=80' },
  { label: 'วิทย์ / วิศวะ', url: 'https://images.unsplash.com/photo-1532012164546-f432f2e3777f?auto=format&fit=crop&w=600&q=80' },
  { label: 'ทั่วไป', url: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=600&q=80' }
];

export default function CreateListingPage() {
  const router = useRouter();
  const { currentUser, loading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && !currentUser) {
      router.replace('/login?reason=post_required');
    }
  }, [authLoading, currentUser, router]);

  const [type, setType] = useState<ListingType>('sale');
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [courseCode, setCourseCode] = useState('');
  const [courseName, setCourseName] = useState('');
  const [faculty, setFaculty] = useState(FACULTIES[1]);
  const [category, setCategory] = useState('Textbooks (ตำราเรียน)');
  const [price, setPrice] = useState('180');
  const [originalPrice, setOriginalPrice] = useState('450');
  const [exchangeFor, setExchangeFor] = useState('');
  const [condition, setCondition] = useState<BookCondition>('good');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState(PRESET_COVERS[0].url);
  const [selectedCoverFile, setSelectedCoverFile] = useState<File | null>(null);
  const [selectedSpots, setSelectedSpots] = useState<string[]>([MEETING_SPOTS[0], MEETING_SPOTS[1]]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const toggleSpot = (spot: string) => {
    if (selectedSpots.includes(spot)) {
      setSelectedSpots(selectedSpots.filter((s) => s !== spot));
    } else {
      setSelectedSpots([...selectedSpots, spot]);
    }
  };

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validationError = validateCoverFile(file);
    if (validationError) {
      setError(validationError);
      alert(`⚠️ ${validationError}`);
      e.target.value = '';
      return;
    }

    setError('');
    setSelectedCoverFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImageUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setError('กรุณาเข้าสู่ระบบก่อนลงประกาศหนังสือ');
      router.push('/login');
      return;
    }

    if (!title || !author) {
      setError('กรุณากรอกชื่อหนังสือและชื่อผู้แต่ง');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      const ownerId = authUser?.id || currentUser.id;
      let finalCoverUrl = imageUrl;

      // Upload cover image file to Supabase Storage bucket `book-covers`
      if (selectedCoverFile) {
        finalCoverUrl = await uploadBookCover(selectedCoverFile, ownerId);
      }

      const created = await createBook({
        title: title.trim(),
        author: author.trim(),
        courseCode: courseCode.trim() || 'RSU101',
        faculty,
        category,
        type,
        price: type === 'sale' ? Number(price || 0) : 0,
        description: description.trim() || 'สภาพดี พร้อมส่งต่อภายในมหาวิทยาลัยรังสิต',
        cover_url: finalCoverUrl,
        status: 'available',
        user_id: ownerId,
      });

      router.push(`/books/${created.id}`);
    } catch (err: any) {
      setError(err.message || 'ไม่สามารถลงประกาศได้');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || !currentUser) {
    return (
      <div className="min-h-screen bg-[#080d0b] text-slate-100 flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center p-6 text-center">
          <p className="text-sm text-emerald-400 font-semibold">
            กำลังตรวจสอบสิทธิ์การเข้าสู่ระบบด้วยอีเมล @rsu.ac.th...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080d0b] text-slate-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-3xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>กลับสู่หน้ารวม</span>
          </Link>
          <span className="text-xs font-mono text-slate-500">REQ 02 — Posting Module</span>
        </div>

        <div className="bg-[#101713] rounded-3xl border border-emerald-900/60 p-6 sm:p-8 shadow-2xl space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-emerald-950/80">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-glow-sm">
              <Plus className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-white">ลงประกาศส่งต่อหนังสือเรียน</h1>
              <p className="text-xs text-slate-400">
                เลือกรูปแบบการส่งต่อ: ซื้อขายในราคาประหยัด แลกเปลี่ยน (Swap) หรือส่งต่อฟรี
              </p>
            </div>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-800 text-xs text-rose-300">
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6 text-xs sm:text-sm">
            {/* 1. Transaction Type */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-2">
                ๑. เลือกรูปแบบการส่งต่อ (3 รูปแบบหลักตามโครงงาน) *
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => setType('sale')}
                  className={`py-3 px-3 rounded-2xl border flex flex-col items-center gap-1.5 transition-all ${
                    type === 'sale'
                      ? 'border-emerald-400 bg-emerald-950/80 text-emerald-300 font-bold shadow-glow-sm'
                      : 'border-emerald-950 bg-[#0a0f0d] text-slate-400 hover:text-white'
                  }`}
                >
                  <DollarSign className="w-5 h-5 text-emerald-400" />
                  <span className="text-xs">💰 ขายต่อราคาประหยัด</span>
                </button>

                <button
                  type="button"
                  onClick={() => setType('swap')}
                  className={`py-3 px-3 rounded-2xl border flex flex-col items-center gap-1.5 transition-all ${
                    type === 'swap'
                      ? 'border-blue-400 bg-blue-950/80 text-blue-300 font-bold shadow-sm'
                      : 'border-emerald-950 bg-[#0a0f0d] text-slate-400 hover:text-white'
                  }`}
                >
                  <Repeat className="w-5 h-5 text-blue-400" />
                  <span className="text-xs">🔄 แลกเปลี่ยน (Swap)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setType('free')}
                  className={`py-3 px-3 rounded-2xl border flex flex-col items-center gap-1.5 transition-all ${
                    type === 'free'
                      ? 'border-amber-400 bg-amber-950/80 text-amber-300 font-bold shadow-sm'
                      : 'border-emerald-950 bg-[#0a0f0d] text-slate-400 hover:text-white'
                  }`}
                >
                  <Gift className="w-5 h-5 text-amber-400" />
                  <span className="text-xs">🎁 แจกฟรี (Giveaway)</span>
                </button>
              </div>
            </div>

            {/* Price / Swap conditions */}
            {type === 'sale' && (
              <div className="p-4 bg-[#0a0f0d] rounded-2xl border border-emerald-900/60 grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    ราคาขายสำหรับนักศึกษา (บาท) *
                  </label>
                  <input
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                    placeholder="เช่น 180"
                    className="w-full bg-[#121915] text-white px-3 py-2 rounded-xl border border-emerald-900/60 focus:outline-none focus:border-emerald-400 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    ราคาปกหนังสือใหม่ (บาท)
                  </label>
                  <input
                    type="number"
                    value={originalPrice}
                    onChange={(e) => setOriginalPrice(e.target.value)}
                    placeholder="เช่น 450 (คำนวณส่วนลด %)"
                    className="w-full bg-[#121915] text-white px-3 py-2 rounded-xl border border-emerald-900/60 focus:outline-none focus:border-emerald-400 font-mono"
                  />
                </div>
              </div>
            )}

            {type === 'swap' && (
              <div className="p-4 bg-blue-950/30 rounded-2xl border border-blue-900/60">
                <label className="block text-xs font-bold text-blue-300 mb-1">
                  หนังสือหรือรายวิชาที่ต้องการแลกเปลี่ยนด้วย *
                </label>
                <input
                  type="text"
                  value={exchangeFor}
                  onChange={(e) => setExchangeFor(e.target.value)}
                  required
                  placeholder="เช่น ต้องการแลกกับตำรา DIT204 หรือหนังสือหมวดปัญญาประดิษฐ์"
                  className="w-full bg-[#121915] text-white px-3 py-2 rounded-xl border border-blue-900/60 focus:outline-none focus:border-blue-400"
                />
              </div>
            )}

            {/* Course Code & Title */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  รหัสวิชา (Course Code) *
                </label>
                <input
                  type="text"
                  value={courseCode}
                  onChange={(e) => setCourseCode(e.target.value.toUpperCase())}
                  required
                  placeholder="เช่น DIT205, DIT204, ENG210"
                  className="w-full bg-[#0a0f0d] font-mono font-bold text-emerald-400 px-3.5 py-2.5 rounded-xl border border-emerald-900/60 focus:outline-none focus:border-emerald-400 uppercase"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  ชื่อรายวิชา (Course Name)
                </label>
                <input
                  type="text"
                  value={courseName}
                  onChange={(e) => setCourseName(e.target.value)}
                  placeholder="เช่น การออกแบบและระบบจัดการฐานข้อมูล"
                  className="w-full bg-[#0a0f0d] text-white px-3.5 py-2.5 rounded-xl border border-emerald-900/60 focus:outline-none focus:border-emerald-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">ชื่อหนังสือ (Title) *</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  placeholder="เช่น Database System Concepts"
                  className="w-full bg-[#0a0f0d] text-white px-3.5 py-2.5 rounded-xl border border-emerald-900/60 focus:outline-none focus:border-emerald-400"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">ผู้แต่ง (Author) *</label>
                <input
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  required
                  placeholder="เช่น Silberschatz, Korth"
                  className="w-full bg-[#0a0f0d] text-white px-3.5 py-2.5 rounded-xl border border-emerald-900/60 focus:outline-none focus:border-emerald-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">คณะ / วิทยาลัย *</label>
                <select
                  value={faculty}
                  onChange={(e) => setFaculty(e.target.value)}
                  className="w-full bg-[#0a0f0d] text-white px-3 py-2.5 rounded-xl border border-emerald-900/60 focus:outline-none focus:border-emerald-400 text-xs"
                >
                  {FACULTIES.filter((f) => !f.includes('ทั้งหมด')).map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">หมวดหมู่หนังสือ *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-[#0a0f0d] text-white px-3 py-2.5 rounded-xl border border-emerald-900/60 focus:outline-none focus:border-emerald-400 text-xs"
                >
                  {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Condition */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                สภาพหนังสือ (Condition)
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'like_new', label: '✨ ใหม่มาก (95%+)' },
                  { id: 'good', label: '👍 สภาพดี (80%+)' },
                  { id: 'fair', label: '📖 พอใช้ มีรอยไฮไลท์' },
                ].map((c) => (
                  <button
                    type="button"
                    key={c.id}
                    onClick={() => setCondition(c.id as BookCondition)}
                    className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-colors ${
                      condition === c.id
                        ? 'border-emerald-400 bg-emerald-950/80 text-emerald-300'
                        : 'border-emerald-950 bg-[#0a0f0d] text-slate-400 hover:text-white'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Meeting Points */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                จุดนัดรับที่สะดวกในมหาวิทยาลัย (เลือกได้หลายจุด)
              </label>
              <div className="flex flex-wrap gap-2">
                {MEETING_SPOTS.map((spot) => {
                  const active = selectedSpots.includes(spot);
                  return (
                    <button
                      type="button"
                      key={spot}
                      onClick={() => toggleSpot(spot)}
                      className={`text-xs px-3 py-1.5 rounded-xl border flex items-center gap-1.5 transition-colors ${
                        active
                          ? 'bg-emerald-500 text-slate-950 border-emerald-500 font-bold'
                          : 'bg-[#0a0f0d] text-slate-400 border-emerald-950 hover:text-white'
                      }`}
                    >
                      <MapPin className="w-3 h-3" />
                      <span>{spot}</span>
                      {active && <span>✓</span>}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Cover image */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">รูปหน้าปกหนังสือ</label>
              <div className="flex items-center gap-4">
                <div className="w-16 h-20 rounded-xl overflow-hidden bg-slate-900 border border-emerald-900/60 flex-shrink-0">
                  <img src={imageUrl} alt="Cover preview" className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <label className="cursor-pointer bg-[#151f1a] hover:bg-[#1a2821] text-emerald-400 px-3 py-1.5 rounded-xl text-xs font-semibold border border-emerald-900/60 flex items-center gap-1.5">
                      <Upload className="w-3.5 h-3.5" /> ถ่ายรูป / เลือกไฟล์รูป
                      <input type="file" accept="image/*" onChange={handleImageFile} className="hidden" />
                    </label>
                    <span className="text-[11px] text-slate-400">ไม่เกิน 5 MB (ย่อขนาดอัตโนมัติ) หรือเลือกปกแม่แบบ:</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {PRESET_COVERS.map((preset, idx) => (
                      <button
                        type="button"
                        key={idx}
                        onClick={() => setImageUrl(preset.url)}
                        className={`text-[10px] px-2 py-0.5 rounded-lg border transition-colors ${
                          imageUrl === preset.url
                            ? 'bg-emerald-500 text-slate-950 font-bold border-emerald-500'
                            : 'bg-[#0a0f0d] text-slate-400 border-emerald-950 hover:text-white'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                คำอธิบายเพิ่มเติม / สภาพกระดาษ
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="เช่น มีไฮไลท์บทที่ 3-4 โน้ตสรุปครบ พร้อมนัดรับช่วงบ่าย..."
                className="w-full bg-[#0a0f0d] text-white px-3.5 py-2.5 rounded-xl border border-emerald-900/60 focus:outline-none focus:border-emerald-400"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-extrabold py-3.5 rounded-2xl shadow-glow-sm hover:shadow-glow-green transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50"
            >
              <CheckCircle className="w-5 h-5" />
              <span>{loading ? 'กำลังบันทึกข้อมูล...' : 'ลงประกาศหนังสือทันที'}</span>
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}

