'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/lib/authContext';
import { SwapInProcess } from '@/lib/types';
import {
  Repeat,
  MapPin,
  Clock,
  CheckCircle,
  Building,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Calendar,
  MessageSquare,
  Award
} from 'lucide-react';
import { MEETING_SPOTS } from '@/lib/mockData';

export default function SwapsPage() {
  const { currentUser } = useAuth();
  const [activeSwap, setActiveSwap] = useState<SwapInProcess | null>(null);
  const [status, setStatus] = useState<string>('Scheduled');

  useEffect(() => {
    async function loadSwap() {
      try {
        const res = await fetch('/api/swap');
        const data = await res.json();
        if (data.success && data.swap) {
          setActiveSwap(data.swap);
          setStatus(data.swap.status);
        }
      } catch (err) {
        console.error(err);
      }
    }
    loadSwap();
  }, []);

  const handleUpdateStatus = async (newStatus: any) => {
    setStatus(newStatus);
    if (!activeSwap) return;
    try {
      await fetch('/api/swap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...activeSwap,
          status: newStatus,
        }),
      });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-[#080d0b] text-slate-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
        {/* Page Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-emerald-950/80">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                <Repeat className="w-5 h-5" />
              </span>
              <h1 className="text-2xl font-black text-white">การแลกเปลี่ยนและนัดรับหนังสือ (Campus Swaps)</h1>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              ติดตามสถานะการแลกเปลี่ยนและนัดรับหนังสือ ณ จุดนัดรับสาธารณะภายในมหาวิทยาลัย
            </p>
          </div>

          <Link
            href="/messages"
            className="flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold rounded-xl shadow-glow-sm transition-all"
          >
            <MessageSquare className="w-4 h-4" />
            <span>เปิดกล่องข้อความแชต</span>
          </Link>
        </div>

        {/* ACTIVE SWAP IN PROCESS CARD (Ultra modern dark & light green design) */}
        {activeSwap && (
          <section className="bg-gradient-to-b from-[#111915] to-[#0c120f] rounded-3xl border border-emerald-500/40 p-6 sm:p-8 shadow-glow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="flex items-center justify-between pb-6 border-b border-emerald-950/80">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-emerald-400 animate-ping" />
                <h2 className="text-base sm:text-lg font-bold text-white">
                  รายการแลกเปลี่ยนที่กำลังดำเนินอยู่ (Active Swap)
                </h2>
              </div>
              <span className="text-xs font-bold font-mono px-3 py-1 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800">
                สถานะ: {status}
              </span>
            </div>

            {/* Visual Swap Flow between Partner & You */}
            <div className="my-8 grid grid-cols-1 md:grid-cols-11 gap-6 items-center">
              {/* Partner Card */}
              <div className="md:col-span-4 bg-[#080d0b] p-5 rounded-2xl border border-emerald-900/60 flex items-center gap-4">
                <img
                  src={activeSwap.partnerAvatar}
                  alt={activeSwap.partnerName}
                  className="w-14 h-14 rounded-2xl object-cover ring-2 ring-emerald-500/40"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-slate-400">คู่แลกเปลี่ยน (Partner)</div>
                  <div className="text-sm font-bold text-white truncate">{activeSwap.partnerName}</div>
                  <div className="text-[11px] text-emerald-400 font-mono mt-0.5">วิศวกรรมคอมพิวเตอร์</div>
                  <div className="mt-2 flex items-center gap-2 pt-2 border-t border-emerald-950/60">
                    <img
                      src={activeSwap.theirBookCover}
                      alt={activeSwap.theirBookTitle}
                      className="w-8 h-10 rounded object-cover shadow-xs"
                    />
                    <div className="text-xs font-semibold text-slate-300 truncate">
                      {activeSwap.theirBookTitle}
                    </div>
                  </div>
                </div>
              </div>

              {/* Middle Swap Arrow */}
              <div className="md:col-span-3 flex flex-col items-center justify-center text-center">
                <div className="w-14 h-14 rounded-full bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center text-emerald-400 shadow-glow-sm my-2">
                  <Repeat className="w-7 h-7 animate-pulse" />
                </div>
                <span className="text-xs font-bold text-emerald-300">แลกเปลี่ยนตำรา</span>
                <span className="text-[10px] text-slate-500">Peer-to-Peer</span>
              </div>

              {/* Your Card */}
              <div className="md:col-span-4 bg-[#080d0b] p-5 rounded-2xl border border-emerald-900/60 flex items-center gap-4">
                <img
                  src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'}
                  alt="You"
                  className="w-14 h-14 rounded-2xl object-cover ring-2 ring-emerald-500/40"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-slate-400">คุณ (You)</div>
                  <div className="text-sm font-bold text-white truncate">{currentUser?.name || 'นิธิชา ภู่เล็ก'}</div>
                  <div className="text-[11px] text-emerald-400 font-mono mt-0.5">นวัตกรรมดิจิทัล & AI</div>
                  <div className="mt-2 flex items-center gap-2 pt-2 border-t border-emerald-950/60">
                    <img
                      src={activeSwap.yourBookCover}
                      alt={activeSwap.yourBookTitle}
                      className="w-8 h-10 rounded object-cover shadow-xs"
                    />
                    <div className="text-xs font-semibold text-slate-300 truncate">
                      {activeSwap.yourBookTitle}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Scheduled Location & Time details */}
            <div className="p-4 bg-[#080d0b] rounded-2xl border border-emerald-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                  <MapPin className="w-4 h-4" />
                  <span>จุดนัดรับ: {activeSwap.meetingPoint}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Clock className="w-3.5 h-3.5" />
                  <span>เวลานัดหมาย: {activeSwap.meetingTime}</span>
                </div>
              </div>

              {/* Status Action Buttons */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleUpdateStatus('Ready for Pickup')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                    status === 'Ready for Pickup'
                      ? 'bg-blue-500 text-white font-bold'
                      : 'bg-[#151f1a] text-slate-300 hover:text-white border border-emerald-950'
                  }`}
                >
                  ถึงจุดนัดรับแล้ว
                </button>
                <button
                  onClick={() => handleUpdateStatus('Completed')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                    status === 'Completed'
                      ? 'bg-emerald-500 text-slate-950 font-black shadow-glow-sm'
                      : 'bg-[#151f1a] text-emerald-400 hover:bg-emerald-950 border border-emerald-900/60'
                  }`}
                >
                  ✓ ส่งมอบสำเร็จ
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Safe Campus Meeting Point Landmark Guide */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Building className="w-4 h-4 text-emerald-400" />
              <span>จุดนัดรับสาธารณะที่แนะนำภายในมหาวิทยาลัย (Safe Zones)</span>
            </h2>
            <span className="text-xs text-slate-500">ม.รังสิต</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                name: 'หน้าหอสมุดกลาง (ตึก 1)',
                desc: 'พื้นที่เปิดโล่ง มีที่นั่งอ่านหนังสือ และมีกล้องวงจรปิด ปลอดภัยสูงสุด',
                popular: 'ยอดนิยมอันดับ 1',
              },
              {
                name: 'โรงอาหารกลาง (Student Union)',
                desc: 'จุดนัดรับช่วงพักกลางวัน มีคนพลุกพล่าน เหมาะสำหรับการตรวจสภาพหนังสือ',
                popular: 'สะดวกช่วงเที่ยง',
              },
              {
                name: 'ลานกิจกรรมตึก 11 (Digital Tech & AI)',
                desc: 'จุดศูนย์กลางของนักศึกษาสาขาไอทีและนวัตกรรมดิจิทัล มีปลั๊กไฟและโต๊ะทำงาน',
                popular: 'ศูนย์รวมเด็ก IT',
              },
            ].map((spot, idx) => (
              <div
                key={idx}
                className="p-4 bg-[#101713] rounded-2xl border border-emerald-900/40 space-y-2 hover:border-emerald-500 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800/80">
                    {spot.popular}
                  </span>
                  <MapPin className="w-3.5 h-3.5 text-slate-500" />
                </div>
                <h3 className="text-sm font-bold text-white">{spot.name}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{spot.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Student Economic Impact / Cost Savings Metric */}
        <section className="p-6 bg-[#101713] rounded-3xl border border-emerald-900/60 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
              <Award className="w-4 h-4" />
              <span>ผลลัพธ์การลดภาระค่าใช้จ่ายทางการศึกษา (Value Review)</span>
            </div>
            <p className="text-xs text-slate-400 max-w-lg">
              ประเมินจากสมมติฐานโครงการ BookLoop: นักศึกษาประหยัดค่าใช้จ่ายได้เฉลี่ย 30–70% ต่อเล่ม เมื่อเทียบกับการซื้อตำราเรียนใหม่ และลดการสร้างขยะกระดาษในสถาบัน
            </p>
          </div>
          <div className="flex items-center gap-6 text-center">
            <div>
              <div className="text-2xl font-black text-emerald-400">~62%</div>
              <div className="text-[10px] text-slate-400">ส่วนลดเฉลี่ย</div>
            </div>
            <div className="w-px h-8 bg-emerald-950" />
            <div>
              <div className="text-2xl font-black text-emerald-400">12 เล่ม</div>
              <div className="text-[10px] text-slate-400">หมุนเวียนในระบบ</div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

