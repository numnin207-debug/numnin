'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Send,
  MapPin,
  Calendar,
  Clock,
  CheckCircle,
  Repeat,
  ShieldCheck,
  Building,
  Sparkles,
  User as UserIcon,
  MessageSquare
} from 'lucide-react';
import { ChatConversation, User, Book, SwapInProcess } from '@/lib/types';
import { MEETING_SPOTS } from '@/lib/mockData';

interface ChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  initialChatId?: string;
  onSwapUpdated?: () => void;
}

export default function ChatModal({
  isOpen,
  onClose,
  currentUser,
  initialChatId,
  onSwapUpdated,
}: ChatModalProps) {
  const [chats, setChats] = useState<ChatConversation[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(initialChatId || null);
  const [messageText, setMessageText] = useState('');
  const [loading, setLoading] = useState(false);
  const [showMeetupForm, setShowMeetupForm] = useState(false);

  // Meetup proposal form states
  const [meetupLocation, setMeetupLocation] = useState(MEETING_SPOTS[0]);
  const [meetupDate, setMeetupDate] = useState('วันนี้');
  const [meetupTime, setMeetupTime] = useState('16:30 น.');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load chats
  const fetchChats = async () => {
    try {
      const res = await fetch(`/api/chats?userId=${currentUser?.id || 'user-me'}`);
      const data = await res.json();
      if (data.success && data.chats) {
        setChats(data.chats);
        if (!activeChatId && data.chats.length > 0) {
          setActiveChatId(data.chats[0].id);
        } else if (initialChatId) {
          setActiveChatId(initialChatId);
        }
      }
    } catch (err) {
      console.error('Failed to fetch chats', err);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchChats();
    }
  }, [isOpen, initialChatId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chats, activeChatId]);

  if (!isOpen) return null;

  const currentChat = chats.find((c) => c.id === activeChatId) || chats[0];
  const partner = currentChat?.participants?.find((p) => p.id !== currentUser?.id) || currentChat?.participants?.[0];

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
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
      console.error('Failed to send message', err);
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
        status: 'accepted', // Auto accepted in demo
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
        onSwapUpdated();
      }
    } catch (err) {
      console.error('Failed to send proposal', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="bg-white rounded-3xl max-w-4xl w-full h-[85vh] max-h-[750px] shadow-2xl border border-emerald-100 flex overflow-hidden relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left Side: Conversation List */}
        <div className="w-1/3 border-r border-slate-200 flex flex-col bg-slate-50/50">
          <div className="p-4 border-b border-slate-200">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-emerald-600" />
              ข้อความ (Messages)
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5">ตกลงนัดรับหนังสือภายในมหาวิทยาลัย</p>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {chats.map((chat) => {
              const other = chat.participants?.find((p) => p.id !== currentUser?.id) || chat.participants?.[0];
              const isSelected = chat.id === activeChatId;
              return (
                <div
                  key={chat.id}
                  onClick={() => setActiveChatId(chat.id)}
                  className={`p-3 cursor-pointer transition-colors flex gap-2.5 items-start ${
                    isSelected ? 'bg-emerald-50/80 border-r-4 border-emerald-600' : 'hover:bg-slate-100/60'
                  }`}
                >
                  <img
                    src={other?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'}
                    alt={other?.name}
                    className="w-10 h-10 rounded-full object-cover ring-1 ring-emerald-200 flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800 truncate">{other?.name}</span>
                      <span className="text-[10px] text-slate-400">{chat.lastMessageTimestamp}</span>
                    </div>
                    {chat.book && (
                      <div className="text-[10px] font-semibold text-emerald-800 truncate">
                        📖 {chat.book.title}
                      </div>
                    )}
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">{chat.lastMessage}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side: Chat Window */}
        <div className="flex-1 flex flex-col bg-white">
          {currentChat && partner ? (
            <>
              {/* Chat Header */}
              <div className="px-5 py-3 border-b border-slate-200 flex items-center justify-between bg-white">
                <div className="flex items-center gap-3">
                  <img
                    src={partner.avatar}
                    alt={partner.name}
                    className="w-10 h-10 rounded-full object-cover ring-2 ring-emerald-200"
                  />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-slate-900">{partner.name}</span>
                      <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                        <ShieldCheck className="w-3 h-3 text-emerald-600" /> นักศึกษา ม.รังสิต
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      {partner.faculty} • {partner.studentId}
                    </p>
                  </div>
                </div>

                {/* Book snippet in header */}
                {currentChat.book && (
                  <div className="hidden sm:flex items-center gap-2 bg-emerald-50 px-3 py-1.5 rounded-2xl border border-emerald-100 max-w-[220px]">
                    <img
                      src={currentChat.book.imageUrl}
                      alt={currentChat.book.title}
                      className="w-6 h-8 rounded object-cover shadow-xs"
                    />
                    <div className="truncate text-left">
                      <div className="text-[11px] font-bold text-slate-800 truncate">
                        {currentChat.book.title}
                      </div>
                      <div className="text-[10px] text-emerald-700 font-semibold">
                        {currentChat.book.courseCode} • {currentChat.book.type === 'free' ? 'แจกฟรี' : currentChat.book.type === 'swap' ? 'แลกเปลี่ยน' : `฿${currentChat.book.price}`}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Messages Stream */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#f8faf9]">
                {currentChat.messages.map((msg) => {
                  const isMe = msg.senderId === (currentUser?.id || 'user-me');
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[75%] rounded-2xl p-3 text-xs md:text-sm shadow-xs ${
                          isMe
                            ? 'bg-emerald-600 text-white rounded-br-xs'
                            : 'bg-white text-slate-800 border border-slate-200/80 rounded-bl-xs'
                        }`}
                      >
                        <p className="whitespace-pre-line leading-relaxed">{msg.text}</p>

                        {/* If this message contains a campus meetup proposal */}
                        {msg.meetupProposal && (
                          <div className={`mt-2.5 pt-2.5 border-t ${isMe ? 'border-emerald-500' : 'border-slate-100'}`}>
                            <div className="flex items-center gap-1.5 font-bold text-xs">
                              <MapPin className="w-3.5 h-3.5" />
                              <span>ใบนัดรับหนังสือในมหาวิทยาลัย</span>
                            </div>
                            <div className="mt-1 text-xs opacity-90 space-y-0.5">
                              <div>📍 จุดนัดรับ: <strong>{msg.meetupProposal.location}</strong></div>
                              <div>📅 วันที่: <strong>{msg.meetupProposal.date}</strong></div>
                              <div>⏰ เวลา: <strong>{msg.meetupProposal.time}</strong></div>
                            </div>
                            <div className="mt-2 flex items-center gap-1 text-[11px] font-bold text-emerald-200">
                              <CheckCircle className="w-3.5 h-3.5 text-white" />
                              <span>สถานะ: ตอบรับการนัดแล้ว (พร้อมส่งมอบ)</span>
                            </div>
                          </div>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400 mt-1 px-1">
                        {msg.timestamp}
                      </span>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Meetup Proposer Form (Expandable) */}
              {showMeetupForm && (
                <div className="p-3 bg-emerald-50 border-t border-emerald-100 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-emerald-600" />
                      เลือกจุดนัดรับหนังสือภายในมหาวิทยาลัย
                    </span>
                    <button
                      onClick={() => setShowMeetupForm(false)}
                      className="text-xs text-slate-500 hover:text-slate-800"
                    >
                      ยกเลิก
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-0.5">จุดนัดรับ:</label>
                      <select
                        value={meetupLocation}
                        onChange={(e) => setMeetupLocation(e.target.value)}
                        className="w-full bg-white px-2 py-1.5 rounded-xl border border-slate-200 text-xs"
                      >
                        {MEETING_SPOTS.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-0.5">วันที่:</label>
                      <input
                        type="text"
                        value={meetupDate}
                        onChange={(e) => setMeetupDate(e.target.value)}
                        placeholder="วันนี้ / พรุ่งนี้"
                        className="w-full bg-white px-2 py-1.5 rounded-xl border border-slate-200 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-0.5">เวลา:</label>
                      <input
                        type="text"
                        value={meetupTime}
                        onChange={(e) => setMeetupTime(e.target.value)}
                        placeholder="16:30 น."
                        className="w-full bg-white px-2 py-1.5 rounded-xl border border-slate-200 text-xs"
                      />
                    </div>
                  </div>
                  <button
                    onClick={handleSendMeetupProposal}
                    disabled={loading}
                    className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-2 rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>ยืนยันและส่งใบนัดรับหนังสือในแชต</span>
                  </button>
                </div>
              )}

              {/* Chat Input Bar */}
              <div className="p-3 border-t border-slate-200 bg-white">
                <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowMeetupForm(!showMeetupForm)}
                    className="p-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold flex items-center gap-1 transition-colors flex-shrink-0"
                    title="นัดรับหนังสือที่จุดต่างๆ ในมหาวิทยาลัย"
                  >
                    <MapPin className="w-4 h-4 text-emerald-600" />
                    <span className="hidden sm:inline">นัดรับหนังสือ</span>
                  </button>

                  <input
                    type="text"
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder="พิมพ์ข้อความ... เช่น สะดวกนัดรับช่วงบ่ายโมงไหมครับ"
                    className="flex-1 bg-slate-50 focus:bg-white px-4 py-2.5 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-300 text-xs md:text-sm"
                  />

                  <button
                    type="submit"
                    className="w-10 h-10 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center transition-colors shadow-sm flex-shrink-0"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-slate-400">
              <MessageSquare className="w-12 h-12 mb-2 text-slate-300" />
              <p className="font-semibold text-slate-600">เลือกบทสนทนาเพื่อเริ่มพูดคุย</p>
              <p className="text-xs text-slate-400 mt-1">หรือกด &quot;ส่งข้อความแชต&quot; จากหน้าหนังสือที่สนใจ</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

