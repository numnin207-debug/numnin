'use client';

import React, { useState } from 'react';
import { X, Upload, Plus, Sparkles, Building, MapPin, Repeat, Gift, DollarSign } from 'lucide-react';
import { CATEGORIES, FACULTIES, MEETING_SPOTS } from '@/lib/mockData';
import { Book, ListingType, BookCondition } from '@/lib/types';

interface NewListingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (bookData: any) => Promise<void>;
  currentCampus: string;
}

const PRESET_COVERS = [
  { label: 'ตำราวิชาการ / IT', url: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80' },
  { label: 'มนุษยศาสตร์และสังคมศาสตร์', url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80' },
  { label: 'บริหาร / ธุรกิจ', url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=600&q=80' },
  { label: 'วิชาศึกษาทั่วไป (RSU Gen-Ed)', url: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&w=600&q=80' },
  { label: 'วิทย์ / วิศวะ', url: 'https://images.unsplash.com/photo-1532012164546-f432f2e3777f?auto=format&fit=crop&w=600&q=80' },
  { label: 'ทั่วไป', url: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=600&q=80' }
];

export default function NewListingModal({
  isOpen,
  onClose,
  onSubmit,
  currentCampus,
}: NewListingModalProps) {
  const [loading, setLoading] = useState(false);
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
  const [selectedSpots, setSelectedSpots] = useState<string[]>([MEETING_SPOTS[0], MEETING_SPOTS[1]]);

  if (!isOpen) return null;

  const toggleSpot = (spot: string) => {
    if (selectedSpots.includes(spot)) {
      setSelectedSpots(selectedSpots.filter((s) => s !== spot));
    } else {
      setSelectedSpots([...selectedSpots, spot]);
    }
  };

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !author || !courseCode) {
      alert('กรุณากรอกชื่อหนังสือ, ผู้แต่ง, และรหัสวิชา');
      return;
    }

    setLoading(true);
    try {
      await onSubmit({
        title,
        author,
        courseCode,
        courseName,
        faculty,
        category,
        type,
        price: type === 'sale' ? Number(price) : 0,
        originalPrice: Number(originalPrice || price),
        exchangeFor: type === 'swap' ? exchangeFor : undefined,
        condition,
        description,
        imageUrl,
        campus: currentCampus,
        meetingPoints: selectedSpots.length > 0 ? selectedSpots : [MEETING_SPOTS[0]],
      });
      onClose();
    } catch (err: any) {
      alert(err.message || 'เกิดข้อผิดพลาดในการลงประกาศ');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-emerald-100 p-6 md:p-8 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-6">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-emerald-100 text-emerald-800">
              <Sparkles className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-xl font-bold text-slate-900">ลงประกาศหนังสือเรียนมือสอง</h2>
              <p className="text-xs text-slate-500">
                เลือกรูปแบบการส่งต่อ: ซื้อขายในราคาประหยัด แลกเปลี่ยน หรือแจกฟรี
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 text-xs md:text-sm">
          {/* Select Type (3 main choices) */}
          <div>
            <label className="block font-bold text-slate-700 mb-2">1. เลือกรูปแบบประกาศ (3 รูปแบบหลัก)</label>
            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => setType('sale')}
                className={`py-3 px-3 rounded-2xl border flex flex-col items-center gap-1.5 transition-all ${
                  type === 'sale'
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-900 font-bold shadow-sm'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                }`}
              >
                <DollarSign className="w-5 h-5 text-emerald-600" />
                <span>💰 ขายต่อราคาประหยัด</span>
              </button>

              <button
                type="button"
                onClick={() => setType('swap')}
                className={`py-3 px-3 rounded-2xl border flex flex-col items-center gap-1.5 transition-all ${
                  type === 'swap'
                    ? 'border-blue-600 bg-blue-50 text-blue-900 font-bold shadow-sm'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                }`}
              >
                <Repeat className="w-5 h-5 text-blue-600" />
                <span>🔄 แลกเปลี่ยน (Swap)</span>
              </button>

              <button
                type="button"
                onClick={() => setType('free')}
                className={`py-3 px-3 rounded-2xl border flex flex-col items-center gap-1.5 transition-all ${
                  type === 'free'
                    ? 'border-amber-600 bg-amber-50 text-amber-900 font-bold shadow-sm'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                }`}
              >
                <Gift className="w-5 h-5 text-amber-600" />
                <span>🎁 แจกฟรี (Giveaway)</span>
              </button>
            </div>
          </div>

          {/* Pricing or Swap requirement */}
          {type === 'sale' && (
            <div className="p-3.5 bg-emerald-50/70 rounded-2xl border border-emerald-100 grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  ราคาขายสำหรับนักศึกษา (บาท) *
                </label>
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                  placeholder="เช่น 150"
                  className="w-full bg-white px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-300"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  ราคาปกเดิม (บาท)
                </label>
                <input
                  type="number"
                  value={originalPrice}
                  onChange={(e) => setOriginalPrice(e.target.value)}
                  placeholder="เช่น 390 (เพื่อคำนวณส่วนลด)"
                  className="w-full bg-white px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-300"
                />
              </div>
            </div>
          )}

          {type === 'swap' && (
            <div className="p-3.5 bg-blue-50/70 rounded-2xl border border-blue-100">
              <label className="block text-xs font-semibold text-blue-900 mb-1">
                หนังสือหรือรายวิชาที่ต้องการแลกเปลี่ยนด้วย *
              </label>
              <input
                type="text"
                value={exchangeFor}
                onChange={(e) => setExchangeFor(e.target.value)}
                required
                placeholder="เช่น Atomic Habits หรือ ตำรา DIT204 หรือหนังสือหมวดปัญญาประดิษฐ์"
                className="w-full bg-white px-3 py-2 rounded-xl border border-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-300"
              />
            </div>
          )}

          {/* Book Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">ชื่อหนังสือ (Title) *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                placeholder="เช่น Database System Concepts"
                className="w-full bg-slate-50 px-3.5 py-2.5 rounded-xl border border-slate-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-300"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">ผู้แต่ง (Author) *</label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                required
                placeholder="เช่น Silberschatz, Korth"
                className="w-full bg-slate-50 px-3.5 py-2.5 rounded-xl border border-slate-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-300"
              />
            </div>
          </div>

          {/* Course Code & Course Name (Core Requirement) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                รหัสวิชา (Course Code) *
              </label>
              <input
                type="text"
                value={courseCode}
                onChange={(e) => setCourseCode(e.target.value.toUpperCase())}
                required
                placeholder="เช่น DIT205, DIT204, ENG210, JPN101"
                className="w-full bg-slate-50 font-mono font-bold px-3.5 py-2.5 rounded-xl border border-slate-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-300 uppercase"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                ชื่อรายวิชา (Course Name)
              </label>
              <input
                type="text"
                value={courseName}
                onChange={(e) => setCourseName(e.target.value)}
                placeholder="เช่น ระบบจัดการฐานข้อมูล"
                className="w-full bg-slate-50 px-3.5 py-2.5 rounded-xl border border-slate-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-300"
              />
            </div>
          </div>

          {/* Faculty & Category */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">คณะ / วิทยาลัย *</label>
              <select
                value={faculty}
                onChange={(e) => setFaculty(e.target.value)}
                className="w-full bg-slate-50 px-3 py-2.5 rounded-xl border border-slate-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-300"
              >
                {FACULTIES.filter((f) => !f.includes('ทั้งหมด')).map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">หมวดหมู่หนังสือ *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-50 px-3 py-2.5 rounded-xl border border-slate-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-300"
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
            <label className="block font-semibold text-slate-700 mb-1">สภาพหนังสือ (Condition)</label>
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
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          {/* Campus Meeting Points (Multi select) */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              จุดนัดรับหนังสือที่สะดวกในมหาวิทยาลัย (เลือกได้หลายจุด)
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
                        ? 'bg-emerald-600 text-white border-emerald-600 font-semibold'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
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

          {/* Book Cover Image */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">รูปหน้าปกหนังสือ</label>
            <div className="flex items-center gap-3">
              <div className="w-16 h-20 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 flex-shrink-0">
                <img src={imageUrl} alt="preview" className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <label className="cursor-pointer bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5" /> อัปโหลดรูปภาพ
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageFile}
                      className="hidden"
                    />
                  </label>
                  <span className="text-[11px] text-slate-400">หรือเลือกจากแม่แบบ:</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_COVERS.map((preset, idx) => (
                    <button
                      type="button"
                      key={idx}
                      onClick={() => setImageUrl(preset.url)}
                      className={`text-[10px] px-2 py-0.5 rounded-lg border transition-colors ${
                        imageUrl === preset.url
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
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
            <label className="block font-semibold text-slate-700 mb-1">
              คำอธิบายเพิ่มเติม / หมายเหตุ
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="ระบุรายละเอียดเพิ่มเติม เช่น มีไฮไลท์บทไหน โน้ตสรุป หรือช่วงเวลาที่สะดวกนัดรับในมอ..."
              className="w-full bg-slate-50 px-3.5 py-2.5 rounded-xl border border-slate-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-300"
            />
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-2xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <span>กำลังบันทึกข้อมูล...</span>
              ) : (
                <>
                  <Plus className="w-5 h-5" />
                  <span>บันทึกและลงประกาศทันที</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

