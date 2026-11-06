'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/lib/authContext';
import { ChatConversation, User, Book } from '@/lib/types';
import { MEETING_SPOTS } from '@/lib/mockData';
import {
  MessageSquare,
  Send,
  MapPin,
  Clock,
  ShieldCheck,
  CheckCircle,
  Building,
  Sparkles,
  ArrowLeft,
  BookOpen
} from 'lucide-react';

export default function MessagesPage() {
  const { currentUser } = useAuth();
  const [chats, setChats] = useState<ChatConversation[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [messageText, setMessageText] = useState('');
  const [showMeetupForm, setShowMeetupForm] = useState(false);

  // Meetup fields
  const [meetupLocation, setMeetupLocation] = useState(MEETING_SPOTS[0]);
  const [meetupDate, setMeetupDate] = useState('วันนี้');
  const [meetupTime, setMeetupTime] = useState('16:30 น.');
  const [loading, setLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchChats = async () => {
    try {
      const res = await fetch(`/api/chats?userId=${currentUser?.id || 'user-me'}`);
      const data = await res.json();
      if (data.success && data.chats) {
        setChats(data.chats);
        if (!activeChatId && data.chats.length > 0) {
          setActiveChatId(data.chats[0].id);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchChats();
  }, [currentUser]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chats, activeChatId]);

  const currentChat = chats.find((c) => c.id === activeChatId) || chats[0];
  const partner = currentChat?.participants?.find((p) => p.id !== currentUser?.id) || currentChat?.participants?.[0];

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() || !activeChatId) return;

    const textToSend = messageText.trim();
    setMessageText('');

    try {
      const res = await fetch(`/api/chats/${activeChatId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderId: currentUser?.id || 'user-me',
          text: textToSend,
        }),
      });
      const data = await res.json();
      if (data.success && data.chat) {
        setChats((prev) =>
          prev.map((c) => (c.id === data.chat.id ? { ...c, ...data.chat } : c))
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendMeetupProposal = async () => {
    if (!activeChatId) return;

    setLoading(true);
    try {
      const proposal = {
        location: meetupLocation,
        date: meetupDate,
        time: meetupTime,
        status: 'accepted',
      };

      const res = await fetch(`/api/chats/${activeChatId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderId: currentUser?.id || 'user-me',
          text: `นัดส่งมอบหนังสือ ณ ${meetupLocation} (${meetupDate} เวลา ${meetupTime})`,
          meetupProposal: proposal,
        }),
      });

      const data = await res.json();
      if (data.success && data.chat) {
        setChats((prev) =>
          prev.map((c) => (c.id === data.chat.id ? { ...c, ...data.chat } : c))
        );
        setShowMeetupForm(false);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080d0b] text-slate-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col">
        {/* Messages Header */}
        <div className="flex items-center justify-between pb-4 border-b border-emerald-950/80 mb-4">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
              <MessageSquare className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-white">ระบบแชตนัดรับหนังสือ (Campus Messenger)</h1>
              <p className="text-xs text-slate-400">สนทนาแบบเรียลไทม์และปักหมุดจุดนัดรับภายในมหาวิทยาลัย</p>
            </div>
          </div>
          <span className="text-xs font-mono text-emerald-400 bg-emerald-950 px-2.5 py-1 rounded-lg border border-emerald-800">
            REQ 04 — In-App Chat
          </span>
        </div>

        {/* Chat Main Container (Dark sleek carbon layout) */}
        <div className="flex-1 min-h-[580px] bg-[#101713] rounded-3xl border border-emerald-900/60 overflow-hidden shadow-2xl flex flex-col md:flex-row">
          {/* Left Column: Conversation List */}
          <div className="w-full md:w-80 border-b md:border-b-0 md:border-r border-emerald-950/80 bg-[#0a0f0d] flex flex-col">
            <div className="p-3.5 border-b border-emerald-950/80">
              <span className="text-xs font-bold text-slate-300">บทสนทนาทั้งหมด ({chats.length})</span>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-emerald-950/60">
              {chats.map((chat) => {
                const other = chat.participants?.find((p) => p.id !== currentUser?.id) || chat.participants?.[0];
                const isSelected = chat.id === activeChatId;
                return (
                  <div
                    key={chat.id}
                    onClick={() => setActiveChatId(chat.id)}
                    className={`p-3.5 cursor-pointer transition-colors flex gap-3 items-start ${
                      isSelected
                        ? 'bg-emerald-950/60 border-l-4 border-emerald-400'
                        : 'hover:bg-[#121915]'
                    }`}
                  >
                    <img
                      src={other?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'}
                      alt={other?.name}
                      className="w-11 h-11 rounded-xl object-cover ring-1 ring-emerald-500/40 flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white truncate">{other?.name}</span>
                        <span className="text-[10px] text-slate-500">{chat.lastMessageTimestamp}</span>
                      </div>
                      {chat.book && (
                        <div className="text-[11px] font-semibold text-emerald-400 truncate mt-0.5">
                          📖 {chat.book.title} ({chat.book.courseCode})
                        </div>
                      )}
                      <p className="text-[11px] text-slate-400 truncate mt-0.5">{chat.lastMessage}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Chat Window */}
          <div className="flex-1 flex flex-col bg-[#0e1411]">
            {currentChat && partner ? (
              <>
                {/* Chat Partner Header */}
                <div className="px-5 py-3.5 border-b border-emerald-950/80 bg-[#121915] flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={partner.avatar}
                      alt={partner.name}
                      className="w-10 h-10 rounded-xl object-cover ring-2 ring-emerald-500/40"
                    />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-white">{partner.name}</span>
                        <span className="text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800/80 px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                          <ShieldCheck className="w-3 h-3 text-emerald-400" /> ยืนยันสิทธิ์แล้ว
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        {partner.faculty} • {partner.studentId}
                      </p>
                    </div>
                  </div>

                  {currentChat.book && (
                    <div className="hidden sm:flex items-center gap-2 bg-[#080d0b] px-3 py-1.5 rounded-xl border border-emerald-900/60 max-w-[240px]">
                      <img
                        src={currentChat.book.imageUrl}
                        alt={currentChat.book.title}
                        className="w-7 h-9 rounded object-cover shadow-xs"
                      />
                      <div className="truncate text-left">
                        <div className="text-[11px] font-bold text-white truncate">
                          {currentChat.book.title}
                        </div>
                        <div className="text-[10px] text-emerald-400 font-mono">
                          {currentChat.book.courseCode} • {currentChat.book.type === 'free' ? 'แจกฟรี' : currentChat.book.type === 'swap' ? 'แลกเปลี่ยน' : `฿${currentChat.book.price}`}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Messages Stream */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-[#090e0c]">
                  {currentChat.messages.map((msg) => {
                    const isMe = msg.senderId === (currentUser?.id || 'user-me');
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-[75%] rounded-2xl p-3.5 text-xs sm:text-sm shadow-md ${
                            isMe
                              ? 'bg-emerald-500 text-slate-950 font-medium rounded-br-none shadow-glow-sm'
                              : 'bg-[#151e19] text-slate-200 border border-emerald-900/60 rounded-bl-none'
                          }`}
                        >
                          <p className="whitespace-pre-line leading-relaxed">{msg.text}</p>

                          {msg.meetupProposal && (
                            <div className={`mt-3 pt-3 border-t ${isMe ? 'border-emerald-600' : 'border-emerald-900/60'}`}>
                              <div className="flex items-center gap-1.5 font-bold text-xs">
                                <MapPin className="w-3.5 h-3.5" />
                                <span>ใบนัดรับหนังสือในมหาวิทยาลัย</span>
                              </div>
                              <div className="mt-1.5 text-xs opacity-95 space-y-0.5">
                                <div>📍 จุดนัดรับ: <strong>{msg.meetupProposal.location}</strong></div>
                                <div>📅 วันที่: <strong>{msg.meetupProposal.date}</strong></div>
                                <div>⏰ เวลา: <strong>{msg.meetupProposal.time}</strong></div>
                              </div>
                              <div className="mt-2 flex items-center gap-1 text-[11px] font-bold text-emerald-950">
                                <CheckCircle className="w-3.5 h-3.5" />
                                <span>สถานะ: ตอบรับการนัดแล้ว (พร้อมส่งมอบ)</span>
                              </div>
                            </div>
                          )}
                        </div>
                        <span className="text-[10px] text-slate-500 mt-1 px-1">
                          {msg.timestamp}
                        </span>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>

                {/* Meetup Proposal Creator Drawer */}
                {showMeetupForm && (
                  <div className="p-4 bg-[#0e1612] border-t border-emerald-900/80 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-emerald-400" />
                        <span>เสนอจุดนัดรับหนังสือภายในมหาวิทยาลัย</span>
                      </span>
                      <button
                        onClick={() => setShowMeetupForm(false)}
                        className="text-xs text-slate-400 hover:text-white"
                      >
                        ยกเลิก
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">จุดนัดรับ:</label>
                        <select
                          value={meetupLocation}
                          onChange={(e) => setMeetupLocation(e.target.value)}
                          className="w-full bg-[#080d0b] text-white px-3 py-2 rounded-xl border border-emerald-900/60 text-xs"
                        >
                          {MEETING_SPOTS.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">วันที่:</label>
                        <input
                          type="text"
                          value={meetupDate}
                          onChange={(e) => setMeetupDate(e.target.value)}
                          className="w-full bg-[#080d0b] text-white px-3 py-2 rounded-xl border border-emerald-900/60 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">เวลา:</label>
                        <input
                          type="text"
                          value={meetupTime}
                          onChange={(e) => setMeetupTime(e.target.value)}
                          className="w-full bg-[#080d0b] text-white px-3 py-2 rounded-xl border border-emerald-900/60 text-xs"
                        />
                      </div>
                    </div>

                    <button
                      onClick={handleSendMeetupProposal}
                      disabled={loading}
                      className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 shadow-glow-sm"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>ยืนยันและส่งใบนัดรับหนังสือในแชต</span>
                    </button>
                  </div>
                )}

                {/* Input Form */}
                <div className="p-3.5 bg-[#121915] border-t border-emerald-950/80">
                  <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowMeetupForm(!showMeetupForm)}
                      className="px-3 py-2 rounded-xl bg-emerald-950 hover:bg-emerald-900 text-emerald-300 text-xs font-semibold flex items-center gap-1.5 border border-emerald-800/80 flex-shrink-0 transition-colors"
                      title="ออกใบนัดรับหนังสือในมหาวิทยาลัย"
                    >
                      <MapPin className="w-4 h-4 text-emerald-400" />
                      <span className="hidden sm:inline">นัดรับในมอ</span>
                    </button>

                    <input
                      type="text"
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      placeholder="พิมพ์ข้อความ... เช่น สะดวกนัดรับช่วงบ่ายโมงที่หน้าหอสมุดไหมครับ"
                      className="flex-1 bg-[#080d0b] text-white px-4 py-2.5 rounded-xl border border-emerald-900/60 focus:outline-none focus:border-emerald-400 text-xs sm:text-sm"
                    />

                    <button
                      type="submit"
                      className="w-10 h-10 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 flex items-center justify-center transition-colors shadow-glow-sm flex-shrink-0"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-500">
                <MessageSquare className="w-12 h-12 mb-3 text-slate-600" />
                <p className="font-semibold text-slate-300">เลือกบทสนทนาเพื่อเริ่มพูดคุย</p>
                <p className="text-xs text-slate-500 mt-1">หรือกด &quot;ส่งข้อความแชต&quot; จากหน้ารายละเอียดหนังสือ</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

