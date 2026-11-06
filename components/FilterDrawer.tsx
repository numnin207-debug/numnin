'use client';

import React from 'react';
import { X, SlidersHorizontal, RotateCcw, Check } from 'lucide-react';
import { FACULTIES, CATEGORIES } from '@/lib/mockData';

interface FilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  selectedFaculty: string;
  onFacultyChange: (f: string) => void;
  selectedCategory: string;
  onCategoryChange: (c: string) => void;
  selectedType: string;
  onTypeChange: (t: string) => void;
  onReset: () => void;
}

export default function FilterDrawer({
  isOpen,
  onClose,
  selectedFaculty,
  onFacultyChange,
  selectedCategory,
  onCategoryChange,
  selectedType,
  onTypeChange,
  onReset,
}: FilterDrawerProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="w-full max-w-md h-full bg-[#101713] border-l border-emerald-900/60 shadow-2xl p-6 flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-300 text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-emerald-950/80">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-5 h-5 text-emerald-400" />
              <h2 className="text-base font-bold text-white">ตัวกรองการค้นหา</h2>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-[#18231e] text-slate-400"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Type Filter */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
              รูปแบบการส่งต่อ
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'all', label: 'ทั้งหมด' },
                { id: 'sale', label: '💰 ซื้อขายมือสอง' },
                { id: 'swap', label: '🔄 แลกเปลี่ยน' },
                { id: 'free', label: '🎁 แจกฟรี' },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => onTypeChange(t.id)}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-colors ${
                    selectedType === t.id
                      ? 'bg-emerald-500 text-slate-950 border-emerald-500 font-bold shadow-glow-sm'
                      : 'bg-[#0a0f0d] text-slate-300 border-emerald-950 hover:bg-[#141d18]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Faculty Filter */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
              คณะ / วิทยาลัย (Faculty)
            </label>
            <select
              value={selectedFaculty}
              onChange={(e) => onFacultyChange(e.target.value)}
              className="w-full bg-[#0a0f0d] border border-emerald-900/60 text-slate-200 text-xs rounded-xl p-2.5 focus:outline-none focus:border-emerald-400"
            >
              {FACULTIES.map((fac) => (
                <option key={fac} value={fac}>
                  {fac}
                </option>
              ))}
            </select>
          </div>

          {/* Category Filter */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
              หมวดหมู่หนังสือ (Category)
            </label>
            <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => onCategoryChange(cat)}
                  className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                    selectedCategory === cat
                      ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-bold'
                      : 'bg-[#0a0f0d] text-slate-300 border-emerald-950 hover:bg-[#141d18]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="pt-6 border-t border-emerald-950/80 flex items-center gap-3">
          <button
            onClick={onReset}
            className="flex-1 py-3 px-4 rounded-xl border border-emerald-900/60 hover:bg-[#16211b] text-xs font-semibold text-slate-300 flex items-center justify-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>ล้างตัวกรอง</span>
          </button>
          <button
            onClick={onClose}
            className="flex-1 py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-xs font-black text-slate-950 flex items-center justify-center gap-1.5 transition-colors shadow-glow-sm"
          >
            <Check className="w-3.5 h-3.5" />
            <span>ดูผลลัพธ์</span>
          </button>
        </div>
      </div>
    </div>
  );
}
