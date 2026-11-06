'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import {
  Layers,
  CheckCircle2,
  AlertTriangle,
  Award,
  Users,
  Clock,
  ShieldCheck,
  FileText,
  DollarSign,
  TrendingUp,
  BookOpen
} from 'lucide-react';

export default function ProjectReportPage() {
  const [activeTab, setActiveTab] = useState<'charter' | 'req' | 'wbs' | 'risks' | 'quality'>('req');

  return (
    <div className="min-h-screen bg-[#080d0b] text-slate-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
        {/* Page Banner */}
        <div className="bg-gradient-to-r from-[#111915] via-[#0d1410] to-[#121a15] rounded-3xl border border-emerald-900/80 p-6 sm:p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider bg-emerald-950 text-emerald-400 border border-emerald-800/80 px-2.5 py-0.5 rounded-full">
                DIT204 / DIT205 Project Report
              </span>
              <span className="text-[11px] font-mono text-slate-400">
                วิทยาลัยนวัตกรรมดิจิทัลเทคโนโลยี มหาวิทยาลัยรังสิต
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              รายงานแผนบริหารโครงการ BookLoop (Executive Project Dashboard)
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
              ระบบเว็บแอปพลิเคชันตลาดย่อยกลางสำหรับการส่งต่อ ซื้อขาย แลกเปลี่ยน และแจกฟรีหนังสือเรียนมือสองสำหรับนักศึกษา
            </p>

            <div className="pt-2 flex flex-wrap gap-4 text-xs text-slate-400">
              <div>
                ผู้จัดทำ: <strong className="text-white">6803834 นางสาวนิธิชา ภู่เล็ก</strong>
              </div>
              <div className="hidden sm:block text-slate-600">•</div>
              <div>
                อาจารย์ที่ปรึกษา: <strong className="text-white">อาจารย์นิษฐเนตร์ ณัฏฐกุลนันท์ & ผศ.ดร.กานต์ ยงศิริวิทย์</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex overflow-x-auto no-scrollbar gap-2 bg-[#101713] p-1.5 rounded-2xl border border-emerald-900/60 text-xs font-semibold">
          {[
            { id: 'req', label: '1. Requirement Register & Traceability' },
            { id: 'charter', label: '2. Project Charter & ขอบเขตระบบ' },
            { id: 'wbs', label: '3. Work Breakdown Structure (WBS)' },
            { id: 'risks', label: '4. Risk Register & Issue Log' },
            { id: 'quality', label: '5. Quality Metrics (>65% Pass Rate)' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as any)}
              className={`px-4 py-2.5 rounded-xl whitespace-nowrap transition-all ${
                activeTab === t.id
                  ? 'bg-emerald-500 text-slate-950 font-bold shadow-glow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-emerald-950/40'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* TAB 1: Requirement Register & Traceability */}
        {activeTab === 'req' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <span>ตารางความสอดคล้องข้อกำหนด (Requirements Traceability Register)</span>
              </h2>
              <span className="text-xs font-mono text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
                100% Complete
              </span>
            </div>

            <div className="bg-[#101713] rounded-3xl border border-emerald-900/60 overflow-hidden divide-y divide-emerald-950/80">
              {[
                {
                  id: 'REQ 01',
                  name: 'ระบบยืนยันตัวตนด้วยอีเมลสถาบัน (Authentication & Profile)',
                  desc: 'ระบบตรวจสอบและอนุญาตให้ผู้ใช้สมัครสมาชิก ล็อกอินได้ด้วยอีเมลสถาบันเท่านั้น พร้อมระบบจำลอง OTP 6 หลัก และหน้าโปรไฟล์',
                  wbs: 'WBS 1.3',
                  testCase: 'T01',
                  status: 'สำเร็จ 100%',
                },
                {
                  id: 'REQ 02',
                  name: 'ระบบลงประกาศหนังสือ 3 รูปแบบ (Posting Module)',
                  desc: 'ผู้ใช้สามารถลงประกาศหนังสือเรียนโดยระบุรหัสวิชา คณะ ราคา เงื่อนไข และเลือกประเภทได้ (ขายต่อ, แลกเปลี่ยน Swap, แจกฟรี Giveaway)',
                  wbs: 'WBS 1.3',
                  testCase: 'T02',
                  status: 'สำเร็จ 100%',
                },
                {
                  id: 'REQ 03',
                  name: 'ระบบค้นหาและคัดกรองตามรหัสวิชา (Search & Filter Module)',
                  desc: 'ระบบมีช่องค้นหาตามรหัสวิชา (เช่น DIT205, DIT204) ตัวคัดกรองตามคณะ และประเภทประกาศ ผลการค้นหาตรงตามเกณฑ์เกิน 65%',
                  wbs: 'WBS 1.3',
                  testCase: 'T03',
                  status: 'สำเร็จ 100%',
                },
                {
                  id: 'REQ 04',
                  name: 'ระบบแชตและนัดรับหนังสือในมหาวิทยาลัย (Chat & Location Component)',
                  desc: 'ผู้ซื้อและผู้ขายสามารถส่งข้อความแชตโต้ตอบและตกลงจุดนัดรับหนังสือภายในมหาวิทยาลัยได้ พร้อมวิดเจ็ต Swap in process',
                  wbs: 'WBS 1.3',
                  testCase: 'T04',
                  status: 'สำเร็จ 100%',
                },
                {
                  id: 'REQ 05',
                  name: 'ส่วนติดต่อผู้ใช้งานที่ตอบสนองทุกอุปกรณ์ (Responsive Modern UI)',
                  desc: 'เว็บไซต์รองรับการแสดงผลบนอุปกรณ์เคลื่อนที่และคอมพิวเตอร์อย่างสวยงามด้วยธีมเขียวอ่อน ดำ ทันสมัย',
                  wbs: 'WBS 1.2',
                  testCase: 'T05',
                  status: 'สำเร็จ 100%',
                },
              ].map((item) => (
                <div key={item.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#121915] transition-colors">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold bg-emerald-950 text-emerald-400 border border-emerald-800/80 px-2 py-0.5 rounded">
                        {item.id}
                      </span>
                      <h3 className="text-sm font-bold text-white">{item.name}</h3>
                    </div>
                    <p className="text-xs text-slate-400">{item.desc}</p>
                    <div className="flex items-center gap-3 text-[11px] text-slate-500 font-mono pt-1">
                      <span>WBS: {item.wbs}</span>
                      <span>•</span>
                      <span>Test Case: {item.testCase}</span>
                    </div>
                  </div>

                  <span className="text-xs font-bold text-emerald-400 bg-emerald-950/80 border border-emerald-800/80 px-3 py-1.5 rounded-xl whitespace-nowrap self-start sm:self-center flex items-center gap-1.5 shadow-sm">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{item.status}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: Charter & Scope */}
        {activeTab === 'charter' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 bg-[#101713] rounded-3xl border border-emerald-900/60 space-y-3">
              <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider">
                วัตถุประสงค์หลักของโครงการ (SMART Objectives)
              </h3>
              <ul className="space-y-2 text-xs text-slate-300 leading-relaxed list-decimal pl-4">
                <li>พัฒนาระบบเว็บไซต์กลาง BookLoop ให้มีฟังก์ชันลงประกาศ 3 รูปแบบ (ขาย/แลก/แจก) ทำงานได้เสร็จสมบูรณ์ 100%</li>
                <li>พัฒนาระบบค้นหาและคัดกรองตามรหัสวิชา คณะ และหมวดหมู่ เพื่อแก้ปัญหาโพสต์ตกเร็วจากโซเชียลมีเดียเดิม</li>
                <li>พัฒนาระบบล็อกอินยืนยันตัวตนด้วยอีเมลสถาบัน และระบบแชตนัดรับหนังสือในมหาวิทยาลัย</li>
              </ul>
            </div>

            <div className="p-6 bg-[#101713] rounded-3xl border border-emerald-900/60 space-y-3">
              <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider">
                ขอบเขตของโครงการ (Project Scope)
              </h3>
              <div className="space-y-2 text-xs">
                <div>
                  <strong className="text-white">In Scope:</strong>
                  <p className="text-slate-400">ระบบยืนยันตัวตนด้วยอีเมลสถาบัน, ระบบโพสต์ลงประกาศ 3 รูปแบบ, ค้นหาตามรหัสวิชา, แชตนัดรับ ณ จุดสาธารณะในมอ</p>
                </div>
                <div>
                  <strong className="text-white">Out of Scope:</strong>
                  <p className="text-slate-400">ระบบตัดเงินออนไลน์บัตรเครดิต, การจัดส่งผ่านขนส่งเอกชน (เน้นนัดรับมือส่งต่อในมหาวิทยาลัย)</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: WBS */}
        {activeTab === 'wbs' && (
          <div className="bg-[#101713] rounded-3xl border border-emerald-900/60 p-6 space-y-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-emerald-400" />
              <span>ผังการแบ่งโครงสร้างงาน (Work Breakdown Structure - WBS)</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              {[
                { id: '1.1', title: 'การศึกษาปัญหาและกำหนดตัวชี้วัด', deliverable: 'เอกสารบทที่ 1-3 และ Project Charter' },
                { id: '1.2', title: 'การออกแบบเว็บไซต์และฐานข้อมูล', deliverable: 'UX/UI Wireframe, Mockup และ Data Schema' },
                { id: '1.3', title: 'การพัฒนาเว็บไซต์หน้าบ้านและหลังบ้าน', deliverable: 'Next.js App Router, Route Handlers, JSON DB' },
                { id: '1.4', title: 'การทดสอบระบบและแก้ไขข้อผิดพลาด', deliverable: 'Test Cases T01-T05 (Pass Rate > 65%)' },
                { id: '1.5', title: 'การจัดทำรายงานและนำเสนอโครงการ', deliverable: 'รายงานฉบับสมบูรณ์ และการสาธิตระบบ' },
              ].map((w) => (
                <div key={w.id} className="p-4 bg-[#0a0f0d] rounded-2xl border border-emerald-900/40 space-y-1.5">
                  <span className="font-mono font-bold text-emerald-400 text-xs">WBS {w.id}</span>
                  <h4 className="font-bold text-white">{w.title}</h4>
                  <p className="text-[11px] text-slate-400">{w.deliverable}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: Risk Register */}
        {activeTab === 'risks' && (
          <div className="bg-[#101713] rounded-3xl border border-emerald-900/60 p-6 space-y-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-400" />
              <span>การบริหารความเสี่ยงและประเด็นปัญหา (Risk Register)</span>
            </h2>

            <div className="space-y-3 text-xs">
              {[
                {
                  id: 'R01',
                  risk: 'ข้อจำกัดเวลาผู้พัฒนาเพียงคนเดียว ส่งผลให้พัฒนาฟังก์ชันไม่ทันตามกำหนด',
                  impact: 'High',
                  response: 'มุ่งเน้นเฉพาะฟังก์ชันหลัก (MVP) 3 รูปแบบการส่งต่อ และระบบแชตให้เสร็จสมบูรณ์',
                  status: 'Resolved (เสร็จสมบูรณ์)',
                },
                {
                  id: 'R02',
                  risk: 'เกิดข้อผิดพลาดทางเทคนิคในการเชื่อมต่อระบบยืนยันตัวตนด้วยอีเมลจริง',
                  impact: 'Medium',
                  response: 'จัดเตรียมระบบจำลองการส่งรหัส Verification Code (OTP) 6 หลักบนหน้าเว็บเพื่อใช้ในการทดสอบ',
                  status: 'Mitigated (พร้อมใช้งาน)',
                },
                {
                  id: 'R03',
                  risk: 'อัตราการทดสอบผ่าน (Test Pass Rate) ไม่ถึงเกณฑ์ขั้นต่ำ 65%',
                  impact: 'Medium',
                  response: 'ทำการทดสอบระบบแบบ Unit & Integration Test ควบคู่กับการพัฒนา',
                  status: 'Passed (100% ผ่านเกณฑ์)',
                },
              ].map((r) => (
                <div key={r.id} className="p-4 bg-[#0a0f0d] rounded-2xl border border-emerald-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-amber-400">{r.id}</span>
                      <strong className="text-white">{r.risk}</strong>
                    </div>
                    <p className="text-slate-400 text-xs">การรับมือ: {r.response}</p>
                  </div>
                  <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950 px-2.5 py-1 rounded-lg border border-emerald-800 self-start sm:self-center">
                    {r.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: Quality Metrics */}
        {activeTab === 'quality' && (
          <div className="p-6 bg-[#101713] rounded-3xl border border-emerald-900/60 space-y-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-emerald-400" />
              <span>เกณฑ์คุณภาพและการทดสอบระบบ (Quality and Acceptance Criteria)</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
              <div className="p-5 bg-[#0a0f0d] rounded-2xl border border-emerald-900/40">
                <div className="text-3xl font-black text-emerald-400">100%</div>
                <div className="text-xs font-bold text-white mt-1">การบรรลุวัตถุประสงค์หลัก</div>
                <div className="text-[10px] text-slate-400 mt-0.5">เป้าหมาย: 100%</div>
              </div>
              <div className="p-5 bg-[#0a0f0d] rounded-2xl border border-emerald-900/40">
                <div className="text-3xl font-black text-emerald-400">100%</div>
                <div className="text-xs font-bold text-white mt-1">อัตราการทดสอบผ่าน (Pass Rate)</div>
                <div className="text-[10px] text-slate-400 mt-0.5">เกณฑ์ขั้นต่ำ: 65% (ผ่านเกณฑ์)</div>
              </div>
              <div className="p-5 bg-[#0a0f0d] rounded-2xl border border-emerald-900/40">
                <div className="text-3xl font-black text-emerald-400">0</div>
                <div className="text-xs font-bold text-white mt-1">Critical Bugs</div>
                <div className="text-[10px] text-slate-400 mt-0.5">ระบบพร้อมเปิดใช้งานจริง</div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
