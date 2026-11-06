'use client';

import React from 'react';
import { X, CheckCircle2, FileText, Award, ShieldCheck, BookOpen, Layers, Users } from 'lucide-react';

interface ProjectDocModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ProjectDocModal({ isOpen, onClose }: ProjectDocModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-emerald-100 p-6 md:p-8 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
          <div className="p-3 rounded-2xl bg-emerald-100 text-emerald-800">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider bg-emerald-50 px-2 py-0.5 rounded-md">
              DIT204 / DIT205 โครงงานบริหารระบบสารสนเทศ
            </span>
            <h2 className="text-xl font-extrabold text-slate-900 mt-0.5">
              แผนบริหารโครงการ BookLoop เว็บไซต์แบ่งปันซื้อขายหนังสือมือสอง
            </h2>
            <p className="text-xs text-slate-500">
              ผู้จัดทำ: 6803834 นางสาวนิธิชา ภู่เล็ก • วิทยาลัยนวัตกรรมดิจิทัลเทคโนโลยี มหาวิทยาลัยรังสิต
            </p>
          </div>
        </div>

        {/* Content sections */}
        <div className="space-y-6 text-xs md:text-sm text-slate-700">
          {/* Executive Overview */}
          <div className="bg-emerald-50/60 p-4 rounded-2xl border border-emerald-100">
            <h3 className="font-bold text-emerald-950 mb-1 flex items-center gap-1.5 text-sm">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              สรุปผลการพัฒนาระบบตามขอบเขตโครงการ (Deliverables)
            </h3>
            <p className="text-slate-600 leading-relaxed text-xs">
              ระบบ BookLoop ได้รับการพัฒนาด้วย Next.js (App Router), API Routes, HTML และ CSS/Tailwind โดยตรงตามข้อกำหนดในรายงานแผนบริหารโครงการ ครอบคลุมทั้งการยืนยันตัวตนด้วยอีเมลสถาบัน การลงประกาศ 3 รูปแบบ (ขาย/แลก/แจกฟรี) การค้นหาตามรหัสวิชา และระบบแชตนัดรับหนังสือพร้อมจุดนัดรับภายในมหาวิทยาลัย
            </p>
          </div>

          {/* Requirements Traceability Matrix */}
          <div>
            <h3 className="font-bold text-slate-900 mb-2 flex items-center gap-1.5 text-sm">
              <Layers className="w-4 h-4 text-emerald-600" />
              ตารางความสอดคล้องข้อกำหนด (Requirement Traceability Register)
            </h3>
            <div className="border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100">
              {[
                {
                  id: 'REQ 01',
                  name: 'ระบบยืนยันตัวตนด้วยอีเมลสถาบัน',
                  detail: 'สมัคร/ล็อกอินด้วยอีเมลสถาบัน (@rsu.ac.th, @*.ac.th) พร้อมระบบจำลอง OTP 6 หลัก',
                  status: 'ผ่านเกณฑ์ 100%',
                },
                {
                  id: 'REQ 02',
                  name: 'ระบบลงประกาศ 3 รูปแบบ',
                  detail: 'รองรับการขายต่อในราคาประหยัด การแลกเปลี่ยน (Swap) และการแจกฟรี (Giveaway) พร้อมคำนวณส่วนลด',
                  status: 'ผ่านเกณฑ์ 100%',
                },
                {
                  id: 'REQ 03',
                  name: 'ระบบค้นหาและคัดกรองตามรหัสวิชา',
                  detail: 'ค้นหาแม่นยำตามรหัสวิชา (DIT205, DIT204 ฯลฯ), คณะ, หมวดหมู่ และประเภทประกาศ',
                  status: 'ผ่านเกณฑ์ 100% (> 65% เป้าหมาย)',
                },
                {
                  id: 'REQ 04',
                  name: 'ระบบแชตและนัดรับหนังสือ',
                  detail: 'ส่งข้อความโต้ตอบ ตกลงวันเวลา และปักหมุดจุดนัดรับสาธารณะในมหาวิทยาลัย พร้อมวิดเจ็ต Swap In Process',
                  status: 'ผ่านเกณฑ์ 100%',
                },
                {
                  id: 'REQ 05',
                  name: 'Responsive UI Design',
                  detail: 'ออกแบบเลย์เอาต์หน้าจอสวยงามตามดีไซน์ BookLoop รองรับทั้งคอมพิวเตอร์และสมาร์ตโฟน',
                  status: 'ผ่านเกณฑ์ 100%',
                },
              ].map((item) => (
                <div key={item.id} className="p-3 flex items-start justify-between gap-3 bg-white hover:bg-slate-50">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded text-xs">
                        {item.id}
                      </span>
                      <span className="font-bold text-slate-800">{item.name}</span>
                    </div>
                    <p className="text-slate-500 text-xs mt-1">{item.detail}</p>
                  </div>
                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full whitespace-nowrap flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Project Stakeholders */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200">
              <span className="text-[11px] font-bold text-slate-400 uppercase">Project Owner & Developer</span>
              <p className="font-bold text-slate-900 mt-1">6803834 นางสาวนิธิชา ภู่เล็ก</p>
              <p className="text-xs text-slate-500">สาขานวัตกรรมดิจิทัลและปัญญาประดิษฐ์</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200">
              <span className="text-[11px] font-bold text-slate-400 uppercase">Project Supervisors</span>
              <p className="font-bold text-slate-900 mt-1">อาจารย์นิษฐเนตร์ ณัฏฐกุลนันท์</p>
              <p className="font-bold text-slate-900">ผศ.ดร.กานต์ ยงศิริวิทย์</p>
            </div>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-6 rounded-xl transition-colors text-xs"
          >
            ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>
  );
}

