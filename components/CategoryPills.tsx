'use client';

import React from 'react';
import { CATEGORIES } from '@/lib/mockData';
import { Sparkles, Gift, Repeat, ShoppingBag } from 'lucide-react';

interface CategoryPillsProps {
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  selectedType: string;
  onSelectType: (type: string) => void;
  selectedFaculty: string;
  onSelectFaculty: (faculty: string) => void;
}

export default function CategoryPills({
  selectedCategory,
  onSelectCategory,
  selectedType,
  onSelectType,
  selectedFaculty,
  onSelectFaculty,
}: CategoryPillsProps) {
  return (
    <div className="space-y-4">
      {/* Top Filter Bar: Transaction Type Pills (All, For Sale, Swap, Free) */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#101713] p-2.5 rounded-2xl border border-emerald-900/60 shadow-lg">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <button
            onClick={() => onSelectType('all')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
              selectedType === 'all'
                ? 'bg-emerald-500 text-slate-950 font-black shadow-glow-sm'
                : 'text-slate-300 hover:bg-[#16211b]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>ทั้งหมด (All)</span>
          </button>

          <button
            onClick={() => onSelectType('sale')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
              selectedType === 'sale'
                ? 'bg-emerald-500 text-slate-950 font-black shadow-glow-sm'
                : 'text-slate-300 hover:bg-emerald-950/60 text-emerald-400'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5 text-emerald-400" />
            <span>💰 ซื้อขายมือสอง</span>
          </button>

          <button
            onClick={() => onSelectType('swap')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
              selectedType === 'swap'
                ? 'bg-blue-500 text-white font-black shadow-sm'
                : 'text-slate-300 hover:bg-blue-950/60 text-blue-400'
            }`}
          >
            <Repeat className="w-3.5 h-3.5 text-blue-400" />
            <span>🔄 แลกเปลี่ยน (Swap)</span>
          </button>

          <button
            onClick={() => onSelectType('free')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
              selectedType === 'free'
                ? 'bg-amber-500 text-slate-950 font-black shadow-sm'
                : 'text-slate-300 hover:bg-amber-950/60 text-amber-400'
            }`}
          >
            <Gift className="w-3.5 h-3.5 text-amber-400" />
            <span>🎁 แจกฟรี (Giveaway)</span>
          </button>
        </div>

        {/* Course Code Quick Tags */}
        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <span className="text-[11px] font-medium text-slate-500">วิชายอดนิยม:</span>
          {['DIT205', 'DIT204', 'ENG210', 'PHY101', 'GEN101'].map((code) => (
            <button
              key={code}
              onClick={() => {
                const el = document.querySelector('input[type="text"]') as HTMLInputElement;
                if (el) {
                  el.value = code;
                  el.dispatchEvent(new Event('input', { bubbles: true }));
                }
              }}
              className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-[#080d0b] text-emerald-400 border border-emerald-900/60 hover:bg-emerald-950 transition-colors"
            >
              {code}
            </button>
          ))}
        </div>
      </div>

      {/* Explore Categories (Exact match to Mockup, in sleek dark + light green styling) */}
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="text-sm font-bold text-white tracking-tight flex items-center gap-1.5">
            <span>Explore categories</span>
            <span className="text-emerald-400 text-xs">หมวดหมู่</span>
          </h2>
          <button
            onClick={() => onSelectCategory('All')}
            className="text-xs font-medium text-slate-400 hover:text-emerald-400 transition-colors"
          >
            See all
          </button>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {CATEGORIES.map((category) => {
            const isSelected =
              selectedCategory === category ||
              (selectedCategory === 'All' && category === 'All');
            return (
              <button
                key={category}
                onClick={() => onSelectCategory(category)}
                className={`px-3.5 py-1.5 rounded-full text-xs whitespace-nowrap transition-all border ${
                  isSelected
                    ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-black shadow-glow-sm'
                    : 'bg-[#101713] hover:bg-[#17221c] text-slate-300 border-emerald-950 font-medium'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
