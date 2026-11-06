'use client';

import React from 'react';
import { CATEGORIES } from '@/lib/mockData';
import { ListingType } from '@/lib/types';
import { Tag, Sparkles, Gift, Repeat, ShoppingBag } from 'lucide-react';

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
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white/60 backdrop-blur-sm p-2 rounded-2xl border border-emerald-100/80">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <button
            onClick={() => onSelectType('all')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              selectedType === 'all'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>ทั้งหมด (All)</span>
          </button>

          <button
            onClick={() => onSelectType('sale')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              selectedType === 'sale'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-emerald-50 text-emerald-800'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5 text-emerald-600" />
            <span>💰 ซื้อขายมือสอง</span>
          </button>

          <button
            onClick={() => onSelectType('swap')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              selectedType === 'swap'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-blue-50 text-blue-800'
            }`}
          >
            <Repeat className="w-3.5 h-3.5 text-blue-600" />
            <span>🔄 แลกเปลี่ยน (Swap)</span>
          </button>

          <button
            onClick={() => onSelectType('free')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              selectedType === 'free'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-amber-50 text-amber-800'
            }`}
          >
            <Gift className="w-3.5 h-3.5 text-amber-600" />
            <span>🎁 แจกฟรี (Giveaway)</span>
          </button>
        </div>

        {/* Course Code Quick Tags */}
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <span className="text-[11px] font-medium text-slate-400">วิชายอดนิยม:</span>
          {['DIT205', 'DIT204', 'ENG210', 'PHY101', 'GEN101'].map((code) => (
            <button
              key={code}
              onClick={() => {
                // Set category or dispatch
                const el = document.querySelector('input[type="text"]') as HTMLInputElement;
                if (el) {
                  el.value = code;
                  el.dispatchEvent(new Event('input', { bubbles: true }));
                }
              }}
              className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200/60 hover:bg-emerald-100 transition-colors"
            >
              {code}
            </button>
          ))}
        </div>
      </div>

      {/* Explore categories Section (Exact Match to Reference Screenshot) */}
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="text-sm font-bold text-slate-800 tracking-tight">Explore categories</h2>
          <button
            onClick={() => onSelectCategory('All')}
            className="text-xs font-medium text-slate-500 hover:text-emerald-700 transition-colors"
          >
            See all
          </button>
        </div>

        {/* Horizontal Category Pill badging matching screenshot */}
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
                    ? 'bg-slate-800 text-white border-slate-800 font-semibold shadow-sm'
                    : 'bg-white hover:bg-slate-50 text-slate-600 border-slate-200 font-medium'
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
