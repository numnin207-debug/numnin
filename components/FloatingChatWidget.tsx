'use client';

import React, { useState } from 'react';
import {
  MessageCircle,
  X,
  Send,
  MapPin,
  Clock,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface FloatingChatWidgetProps {
  onOpenFullChat?: () => void;
}

export default function FloatingChatWidget({ onOpenFullChat }: FloatingChatWidgetProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 'm1',
      sender: 'Sam D.',
      text: 'Hi! Is CS201 Data Structures still available for swap?',
      time: '2:45 PM',
      isMe: false,
    },
    {
      id: 'm2',
      sender: 'You',
      text: 'Yes! Can we meet at the Library front gate at 3 PM?',
      time: '2:48 PM',
      isMe: true,
    },
    {
      id: 'm3',
      sender: 'Sam D.',
      text: 'Sure, see you there!',
      time: '2:50 PM',
      isMe: false,
    },
  ]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    setMessages((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}`,
        sender: 'You',
        text: inputText,
        time: 'Just now',
        isMe: true,
      },
    ]);
    setInputText('');
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-full bg-[#0B1220] text-white shadow-card hover:bg-[#141E33] transition-all border border-slate-700 group"
      >
        <div className="w-2 h-2 rounded-full bg-[#2FB57F] animate-ping" />
        <MessageCircle className="w-4 h-4 text-[#2FB57F]" />
        <span className="text-xs font-bold font-sans">In-Campus Pickup Chat</span>
        <span className="px-1.5 py-0.5 rounded-full bg-[#2FB57F] text-[#0B1220] text-[10px] font-black">
          1
        </span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 w-80 sm:w-88 bg-white rounded-16 shadow-card border border-slate-200 overflow-hidden flex flex-col font-sans transition-all">
      {/* Navy Header */}
      <div className="bg-[#0B1220] px-4 py-3 text-white flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80"
              alt="Sam D."
              className="w-8 h-8 rounded-full object-cover ring-2 ring-[#2FB57F]"
            />
            <span className="w-2.5 h-2.5 rounded-full bg-[#2FB57F] absolute -bottom-0.5 -right-0.5 ring-2 ring-[#0B1220]" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-white">Sam D.</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#CDEBDD]/20 text-[#CDEBDD] font-mono">
                CS201 ⇄ DIT205
              </span>
            </div>
            <p className="text-[10px] text-slate-300">Active · In-Campus Pickup</p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsOpen(false)}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Pickup Location Chip banner */}
      <div className="bg-[#F4FBF7] px-3.5 py-2 border-b border-slate-100 flex items-center justify-between text-[11px]">
        <div className="flex items-center gap-1.5 font-bold text-[#0B1220]">
          <MapPin className="w-3.5 h-3.5 text-[#2FB57F]" />
          <span>Pickup Location:</span>
          <span className="px-2 py-0.5 rounded-full bg-[#CDEBDD] text-[#0B1220] font-semibold text-[10px]">
            Library Gate 2
          </span>
        </div>
        <div className="flex items-center gap-1 text-slate-500 text-[10px]">
          <Clock className="w-3 h-3 text-[#2FB57F]" />
          <span>3:00 PM</span>
        </div>
      </div>

      {/* Chat Messages Preview Body */}
      <div className="p-3.5 space-y-2.5 max-h-56 overflow-y-auto bg-white text-xs">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col ${m.isMe ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-3 py-2 text-xs leading-relaxed ${
                m.isMe
                  ? 'bg-[#2FB57F] text-white rounded-br-xs shadow-xs'
                  : 'bg-[#F4FBF7] text-[#0B1220] rounded-bl-xs border border-slate-100'
              }`}
            >
              <p>{m.text}</p>
            </div>
            <span className="text-[9px] text-slate-400 mt-0.5 px-1 font-mono">
              {m.time}
            </span>
          </div>
        ))}
      </div>

      {/* Message Input Form */}
      <form onSubmit={handleSend} className="p-2.5 bg-[#F4FBF7] border-t border-slate-100 flex items-center gap-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Reply message..."
          className="flex-1 bg-white text-xs text-[#0B1220] placeholder-slate-400 px-3 py-2 rounded-full border border-slate-200 focus:outline-none focus:border-[#2FB57F]"
        />
        <button
          type="submit"
          className="w-8 h-8 rounded-full bg-[#2FB57F] hover:bg-[#269c6c] text-white flex items-center justify-center transition-colors shadow-xs"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
}

