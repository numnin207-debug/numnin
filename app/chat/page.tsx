'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  BookOpen,
  MessageCircle,
  Send,
  MapPin,
  Clock,
  ArrowLeft,
  Search,
  CheckCircle2,
  Check,
  Sparkles,
  User as UserIcon,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/authContext';
import { getBooks, updateBookStatus } from '@/lib/storage';
import { Book } from '@/lib/types';
import { RSU_MEETING_SPOTS } from '@/lib/mockData';
import { generateCoverSvgUri } from '@/lib/textbookCovers';

export interface SupabaseMessage {
  id: string;
  book_id: string;
  book_title?: string;
  sender_id: string;
  receiver_id?: string;
  sender_name: string;
  content: string;
  is_read?: boolean;
  created_at: string;
}

export interface ChatRoomSummary {
  roomKey: string;
  bookId: string;
  bookTitle: string;
  partnerId: string;
  partnerName: string;
  coverUrl: string;
  lastMessage: string;
  lastTimestamp: string;
  messageCount: number;
  unreadCount: number;
}

function formatTime(isoString?: string): string {
  if (!isoString) return '';
  try {
    const d = new Date(isoString);
    return d.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) + ' น.';
  } catch {
    return '';
  }
}

export default function ChatPage() {
  const router = useRouter();
  const { currentUser, isAdmin, loading: authLoading, refreshUnreadCount } = useAuth();

  const [books, setBooks] = useState<Book[]>([]);
  const [allMessages, setAllMessages] = useState<SupabaseMessage[]>([]);
  const [activeRoomKey, setActiveRoomKey] = useState<string>('');
  const [pendingRoom, setPendingRoom] = useState<{
    bookId: string;
    bookTitle: string;
    partnerName: string;
    partnerId: string;
  } | null>(null);

  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(true);
  const [roomSearch, setRoomSearch] = useState('');

  // Mobile view state: toggle between room list and active chat on small screens (< md)
  const [mobileShowChat, setMobileShowChat] = useState(false);

  // RSU Meet-up Spot controls
  const [selectedSpot, setSelectedSpot] = useState(RSU_MEETING_SPOTS[0]);
  const [meetTime, setMeetTime] = useState('15:00 น.');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 1. Protect /chat route — redirect unauthenticated users to /login
  useEffect(() => {
    if (!authLoading && !currentUser) {
      router.replace('/login?reason=chat_required');
    }
  }, [authLoading, currentUser, router]);

  // 2. Read URL query params (?bookId=...&title=...&seller=...&sellerId=...)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const qBookId = params.get('bookId');
    const qTitle = params.get('title');
    const qSeller = params.get('seller');
    const qSellerId = params.get('sellerId');

    if (qBookId) {
      const partnerId = qSellerId || '';
      const rKey = `${qBookId}:${partnerId || 'default'}`;
      setActiveRoomKey(rKey);
      setMobileShowChat(true);
      setPendingRoom({
        bookId: qBookId,
        bookTitle: qTitle || 'หนังสือเรียน ม.รังสิต',
        partnerName: qSeller || 'เจ้าของหนังสือ (RSU)',
        partnerId,
      });
    }
  }, []);

  // 3. Load books catalog (for cover thumbnails, owner IDs & names)
  useEffect(() => {
    getBooks()
      .then((list) => setBooks(list))
      .catch(() => {});
  }, []);

  // 4. Fetch messages from Supabase `messages` table
  const fetchMessages = useCallback(async () => {
    if (!currentUser?.id) return;
    try {
      setLoadingMessages(true);
      const { data, error } = await supabase
        .from('messages')
        .select('id, book_id, book_title, sender_id, receiver_id, sender_name, content, is_read, created_at')
        .order('created_at', { ascending: true });

      if (error) {
        console.error('[BookLoop Chat] Supabase fetch messages error:', error.message);
        return;
      }

      // STRICT PRIVACY FILTER: A message MUST involve currentUser (either as sender or as receiver)
      const rows = ((data || []) as any[]).filter((m) => {
        const isSender = String(m.sender_id) === String(currentUser.id);
        const isReceiver = String(m.receiver_id) === String(currentUser.id);
        return isSender || isReceiver;
      }) as SupabaseMessage[];

      setAllMessages(rows);
    } finally {
      setLoadingMessages(false);
    }
  }, [currentUser?.id]);

  useEffect(() => {
    if (!authLoading && currentUser) {
      fetchMessages();
    }
  }, [authLoading, currentUser, fetchMessages]);

  // 5. Mark messages in a room as read (is_read = true in Supabase)
  const markRoomAsRead = useCallback(
    async (bookId: string, partnerId?: string) => {
      if (!currentUser?.id || !bookId) return;

      // Optimistic update in local state
      setAllMessages((prev) =>
        prev.map((m) => {
          if (
            m.book_id === bookId &&
            m.receiver_id === currentUser.id &&
            (!partnerId || m.sender_id === partnerId) &&
            !m.is_read
          ) {
            return { ...m, is_read: true };
          }
          return m;
        })
      );

      // Persist is_read = true to Supabase
      try {
        let query = supabase
          .from('messages')
          .update({ is_read: true })
          .eq('book_id', bookId)
          .eq('receiver_id', currentUser.id)
          .eq('is_read', false);

        if (partnerId) {
          query = query.eq('sender_id', partnerId);
        }

        await query;
        // Refresh global unread badge on navbar
        if (refreshUnreadCount) refreshUnreadCount();
      } catch (err) {
        console.warn('[BookLoop Chat] markRoomAsRead error:', err);
      }
    },
    [currentUser?.id, refreshUnreadCount]
  );

  // 6. Subscribe to Supabase Realtime (`supabase.channel`) for INSERT & UPDATE on `messages`
  useEffect(() => {
    if (!currentUser?.id) return;

    const channel = supabase
      .channel(`bookloop-chat-realtime-${currentUser.id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        (payload) => {
          const incoming = payload.new as SupabaseMessage;
          if (!incoming || !incoming.id) return;

          // Check if message belongs to currentUser
          const isRelevant =
            String(incoming.sender_id) === String(currentUser.id) ||
            String(incoming.receiver_id) === String(currentUser.id);

          if (!isRelevant) return;

          setAllMessages((prev) => {
            if (prev.some((m) => m.id === incoming.id)) return prev;
            return [...prev, incoming];
          });

          // If incoming message belongs to currently active room and receiver is currentUser, mark read immediately
          if (incoming.receiver_id === currentUser.id) {
            if (activeRoomKey.startsWith(`${incoming.book_id}:`)) {
              markRoomAsRead(incoming.book_id, incoming.sender_id);
            }
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'messages' },
        (payload) => {
          const updated = payload.new as SupabaseMessage;
          if (!updated || !updated.id) return;
          setAllMessages((prev) =>
            prev.map((m) => (m.id === updated.id ? { ...m, ...updated } : m))
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentUser?.id, activeRoomKey, markRoomAsRead]);

  // Scroll to bottom when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [allMessages, activeRoomKey]);

  // 7. Group chat rooms by book_id & partner_id
  // 7. Group chat rooms by book_id & partner_id (Strict Privacy: Only rooms involving currentUser)
  const roomsMap = new Map<string, ChatRoomSummary>();

  for (const msg of allMessages) {
    const isMeSender = String(msg.sender_id) === String(currentUser?.id);
    const isMeReceiver = String(msg.receiver_id) === String(currentUser?.id);

    // Strictly skip any message that does not involve currentUser
    if (!isMeSender && !isMeReceiver) {
      continue;
    }

    const matchedBook = books.find((b) => b.id === msg.book_id);

    // Partner is the OTHER person in the conversation
    let partnerId = isMeSender ? (msg.receiver_id || '') : msg.sender_id;
    if (!partnerId && matchedBook?.user_id && matchedBook.user_id !== currentUser?.id) {
      partnerId = matchedBook.user_id;
    }
    if (!partnerId) continue;

    // Determine partner's display name
    let partnerName = '';
    if (!isMeSender && msg.sender_name) {
      partnerName = msg.sender_name;
    } else if (matchedBook?.seller?.name) {
      partnerName = matchedBook.seller.name;
    } else if (matchedBook?.author) {
      partnerName = matchedBook.author;
    } else {
      partnerName = 'คู่สนทนา (RSU)';
    }

    const roomKey = `${msg.book_id}:${partnerId}`;
    const existing = roomsMap.get(roomKey);
    const isUnreadForMe = isMeReceiver && !msg.is_read;

    roomsMap.set(roomKey, {
      roomKey,
      bookId: msg.book_id,
      bookTitle: msg.book_title || matchedBook?.title || existing?.bookTitle || 'หนังสือเรียน ม.รังสิต',
      partnerId,
      partnerName: existing?.partnerName && existing.partnerName !== 'คู่สนทนา (RSU)' ? existing.partnerName : partnerName,
      coverUrl: matchedBook?.imageUrl || existing?.coverUrl || generateCoverSvgUri('DIT205'),
      lastMessage: msg.content,
      lastTimestamp: formatTime(msg.created_at),
      messageCount: (existing?.messageCount || 0) + 1,
      unreadCount: (existing?.unreadCount || 0) + (isUnreadForMe ? 1 : 0),
    });
  }

  // If user clicked "ทักแชท" on a book and arrived here via URL query params, add pending room if not already exists
  if (pendingRoom) {
    const matchedBook = books.find((b) => b.id === pendingRoom.bookId);
    const partnerId = pendingRoom.partnerId || matchedBook?.user_id || matchedBook?.seller?.id || '';
    if (partnerId && partnerId !== currentUser?.id) {
      const roomKey = `${pendingRoom.bookId}:${partnerId}`;
      if (!roomsMap.has(roomKey)) {
        roomsMap.set(roomKey, {
          roomKey,
          bookId: pendingRoom.bookId,
          bookTitle: matchedBook?.title || pendingRoom.bookTitle,
          partnerId,
          partnerName: matchedBook?.seller?.name || pendingRoom.partnerName,
          coverUrl: matchedBook?.imageUrl || generateCoverSvgUri('DIT205'),
          lastMessage: 'เริ่มการสนทนาเพื่อนัดรับหนังสือ...',
          lastTimestamp: '',
          messageCount: 0,
          unreadCount: 0,
        });
      }
    }
  }

  const roomsList = Array.from(roomsMap.values())
    .filter((r) =>
      roomSearch.trim()
        ? r.bookTitle.toLowerCase().includes(roomSearch.toLowerCase()) ||
          r.partnerName.toLowerCase().includes(roomSearch.toLowerCase())
        : true
    )
    .reverse();

  // Auto-select first room if none selected
  useEffect(() => {
    if (!activeRoomKey && roomsList.length > 0) {
      setActiveRoomKey(roomsList[0].roomKey);
    }
  }, [activeRoomKey, roomsList]);

  // When room becomes active, mark unread messages as read!
  useEffect(() => {
    if (activeRoomKey && roomsMap.has(activeRoomKey)) {
      const current = roomsMap.get(activeRoomKey)!;
      if (current.unreadCount > 0) {
        markRoomAsRead(current.bookId, current.partnerId);
      }
    }
  }, [activeRoomKey, markRoomAsRead]);

  const activeRoom = activeRoomKey ? roomsMap.get(activeRoomKey) || null : null;

  // Filter messages for active room: strictly between currentUser and activeRoom.partnerId
  const activeMessages = allMessages.filter((m) => {
    if (!activeRoom) return false;
    if (m.book_id !== activeRoom.bookId) return false;
    if (!activeRoom.partnerId) return false;

    const isMatch =
      (String(m.sender_id) === String(currentUser?.id) && String(m.receiver_id) === String(activeRoom.partnerId)) ||
      (String(m.sender_id) === String(activeRoom.partnerId) && String(m.receiver_id) === String(currentUser?.id));

    return isMatch;
  });

  // 8. Send real message (User-to-User, NO AI, NO Auto-Reply)
  const sendTextMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || !currentUser || !activeRoom || sending) return;

    setSending(true);
    try {
      // Determine receiver_id
      let targetReceiverId = activeRoom.partnerId;
      if (!targetReceiverId) {
        const matchedBook = books.find((b) => b.id === activeRoom.bookId);
        if (matchedBook && matchedBook.user_id && matchedBook.user_id !== currentUser.id) {
          targetReceiverId = matchedBook.user_id;
        } else {
          const otherMsg = activeMessages.slice().reverse().find((m) => m.sender_id !== currentUser.id);
          targetReceiverId = otherMsg?.sender_id || '';
        }
      }

      const payload: any = {
        book_id: activeRoom.bookId,
        book_title: activeRoom.bookTitle,
        sender_id: currentUser.id,
        receiver_id: targetReceiverId || null,
        sender_name: currentUser.name,
        content: trimmed,
        is_read: false,
      };

      const { data: insertedUserMsg, error: userErr } = await supabase
        .from('messages')
        .insert(payload)
        .select('id, book_id, book_title, sender_id, receiver_id, sender_name, content, is_read, created_at')
        .single();

      if (userErr) {
        console.error('[BookLoop Chat] Insert user message error:', userErr.message);
        alert(`ส่งข้อความไม่สำเร็จ: ${userErr.message}`);
        return;
      }

      if (insertedUserMsg) {
        setAllMessages((prev) =>
          prev.some((m) => m.id === insertedUserMsg.id)
            ? prev
            : [...prev, insertedUserMsg as SupabaseMessage]
        );
      }

      setInputText('');
    } catch (err: any) {
      console.error('[BookLoop Chat] sendTextMessage exception:', err);
    } finally {
      setSending(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendTextMessage(inputText);
  };

  const handleSendMeetupSpot = () => {
    sendTextMessage(`📍 ขอนัดรับหนังสือที่: ${selectedSpot} (วันนี้ เวลา ${meetTime})`);
  };

  // 9. Confirm Delivery / Swap Completed (เฉพาะเจ้าของโพสต์เท่านั้น)
  const handleConfirmDeliveryFromChat = async () => {
    if (!activeRoom || !currentUser) return;
    const bookInState = books.find((b) => String(b.id) === String(activeRoom.bookId));
    const bookOwnerId = bookInState?.user_id || bookInState?.sellerId || bookInState?.seller?.id || '';

    if (!bookOwnerId || String(bookOwnerId) !== String(currentUser.id)) {
      alert('เฉพาะเจ้าของโพสต์หนังสือเท่านั้นที่สามารถยืนยันการส่งมอบสำเร็จได้');
      return;
    }

    const ok = confirm(
      `คุณต้องการยืนยันว่าการส่งมอบ/แลกเปลี่ยนหนังสือ "${activeRoom.bookTitle}" สำเร็จเรียบร้อยแล้วใช่หรือไม่?\n\n(สถานะจะเปลี่ยนเป็น 'completed' และนำออกจากชั้นวางหน้าหลักทันที)`
    );
    if (!ok) return;

    try {
      await updateBookStatus(activeRoom.bookId, 'completed');
      setBooks((prev) =>
        prev.map((b) => (String(b.id) === String(activeRoom.bookId) ? { ...b, status: 'completed' } : b))
      );
      await sendTextMessage(
        `🎉 ยืนยันการส่งมอบ/แลกเปลี่ยนหนังสือ "${activeRoom.bookTitle}" สำเร็จเรียบร้อยแล้ว! ขอบคุณที่ร่วมส่งต่อความรู้ใน ม.รังสิต`
      );
      alert('🎉 บันทึกสถานะส่งมอบสำเร็จเรียบร้อยแล้ว!');
    } catch (err: any) {
      alert(`ไม่สามารถอัปเดตสถานะได้: ${err.message}`);
    }
  };

  if (authLoading || !currentUser) {
    return (
      <div className="min-h-screen bg-light-oak flex items-center justify-center p-6">
        <div className="bg-white/90 px-6 py-4 rounded-2xl border border-[#D5B892] shadow-lg flex items-center gap-3 text-sm font-bold text-[#24140E]">
          <RefreshCw className="w-4 h-4 animate-spin text-[#E58A2B]" />
          <span>กำลังตรวจสอบสิทธิ์การเข้าใช้งานแชท...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-light-oak font-sans">
      {/* ── Top Dark Wood Header ── */}
      <header className="bg-dark-wood sticky top-0 z-40 border-b border-[#3D2517]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="p-2 rounded-xl bg-[#1D100A] hover:bg-[#2A180F] border border-[#4A2D1C] text-stone-300 hover:text-white transition-colors"
              title="กลับหน้าหลัก"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <Link href="/" className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#E58A2B] to-[#C97217] flex items-center justify-center shadow">
                <BookOpen className="w-4.5 h-4.5 text-white" />
              </div>
              <div>
                <span className="text-lg font-black text-white">
                  Book<span className="text-[#E58A2B]">Loop</span> Chat
                </span>
                <span className="block text-[10px] text-amber-200/80">
                  แชทระหว่างผู้ใช้งานจริง ม.รังสิต (Realtime)
                </span>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <Link
              href="/my-posts"
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-[#1D100A] hover:bg-[#2A180F] border border-[#4A2D1C] hover:border-[#E58A2B] text-[#F5EDD0] hover:text-white text-xs font-bold transition-all whitespace-nowrap"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#E58A2B] shrink-0" />
              <span>โพสต์ของฉัน</span>
            </Link>
            {isAdmin && (
              <Link
                href="/admin"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-600 hover:bg-red-500 text-white text-xs font-bold border border-red-400/40"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Admin Dashboard</span>
              </Link>
            )}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#1D100A] border border-[#4A2D1C]">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-6 h-6 rounded-full object-cover"
              />
              <span className="text-xs font-bold text-stone-200 hidden sm:inline">
                {currentUser.name}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* ── Main Split Chat Container (Responsive: 1-pane on Mobile, 2-pane on Desktop) ── */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-2 sm:p-4 lg:p-6">
        <div className="bg-[#FFFDF9] rounded-2xl sm:rounded-3xl border border-[#D5B892] shadow-2xl overflow-hidden flex flex-col md:flex-row h-[calc(100dvh-82px)] md:h-[calc(100vh-128px)] min-h-[480px]">
          
          {/* ── LEFT SIDEBAR: รายการห้องแชทแยกตามคู่สนทนาและหนังสือ ── */}
          <aside className={`${mobileShowChat && activeRoom ? 'hidden md:flex' : 'flex'} w-full md:w-80 lg:w-96 md:border-r border-[#E5D3B8] flex-col bg-[#FAF5E8]/60 shrink-0 flex-1 md:flex-none overflow-hidden`}>
            <div className="p-4 border-b border-[#E5D3B8] bg-[#FAF5E8]">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-black text-[#24140E] flex items-center gap-2">
                  <MessageCircle className="w-4 h-4 text-[#E58A2B]" />
                  <span>ห้องแชทสนทนา ({roomsList.length})</span>
                </h2>
                <button
                  onClick={fetchMessages}
                  className="p-1.5 rounded-lg hover:bg-amber-100 text-stone-500 hover:text-[#24140E] transition-colors"
                  title="รีเฟรชแชท"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingMessages ? 'animate-spin' : ''}`} />
                </button>
              </div>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={roomSearch}
                  onChange={(e) => setRoomSearch(e.target.value)}
                  placeholder="ค้นหาห้องแชทด้วยชื่อหนังสือหรือคู่สนทนา..."
                  className="w-full pl-8 pr-3 py-2 rounded-xl border border-[#D5B892] bg-white text-xs text-black placeholder:text-stone-400 focus:outline-none focus:border-[#E58A2B]"
                />
              </div>
            </div>

            {/* Room List */}
            <div className="flex-1 overflow-y-auto divide-y divide-[#EFE2CE]">
              {roomsList.length === 0 ? (
                <div className="p-8 text-center text-stone-400">
                  <MessageCircle className="w-10 h-10 mx-auto mb-2 opacity-30 text-[#E58A2B]" />
                  <p className="text-xs font-bold text-stone-500">ยังไม่มีบทสนทนา</p>
                  <p className="text-[11px] mt-1">
                    ไปที่หน้าหลักแล้วกด &ldquo;ทักแชทนัดรับ&rdquo; บนหนังสือที่สนใจได้เลย
                  </p>
                  <Link
                    href="/"
                    className="inline-block mt-3 px-4 py-1.5 rounded-full bg-[#E58A2B] text-white text-xs font-bold"
                  >
                    เลือกดูหนังสือ
                  </Link>
                </div>
              ) : (
                roomsList.map((room) => {
                  const isActive = room.roomKey === activeRoomKey;
                  return (
                    <button
                      key={room.roomKey}
                      onClick={() => {
                        setActiveRoomKey(room.roomKey);
                        setMobileShowChat(true);
                        if (room.unreadCount > 0) {
                          markRoomAsRead(room.bookId, room.partnerId);
                        }
                      }}
                      className={`w-full text-left p-3.5 flex items-center gap-3 transition-all relative ${
                        isActive
                          ? 'bg-[#E58A2B]/15 border-l-4 border-[#E58A2B]'
                          : 'hover:bg-amber-50/70'
                      }`}
                    >
                      <div className="relative shrink-0">
                        <img
                          src={room.coverUrl}
                          alt={room.bookTitle}
                          onError={(e) => {
                            const img = e.currentTarget;
                            if (!img.dataset.fallbackApplied) {
                              img.dataset.fallbackApplied = 'true';
                              img.src = generateCoverSvgUri('DIT205');
                            }
                          }}
                          className="w-11 h-14 rounded-lg object-cover shadow border border-stone-200 bg-stone-800"
                        />
                        {room.unreadCount > 0 && (
                          <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-black flex items-center justify-center shadow border border-white">
                            {room.unreadCount > 99 ? '99+' : room.unreadCount}
                          </span>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <h3 className={`text-xs truncate ${room.unreadCount > 0 ? 'font-black text-[#24140E]' : 'font-bold text-[#24140E]'}`}>
                            {room.bookTitle}
                          </h3>
                          {room.lastTimestamp && (
                            <span className="text-[10px] text-stone-400 shrink-0">
                              {room.lastTimestamp}
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-[#C97217] font-semibold truncate mt-0.5">
                          คู่สนทนา: {room.partnerName}
                        </p>
                        <p className={`text-[11px] truncate mt-0.5 ${room.unreadCount > 0 ? 'font-bold text-[#24140E]' : 'text-stone-500'}`}>
                          {room.lastMessage}
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          {/* ── RIGHT PANEL: ประวัติข้อความแชทสด (Supabase Realtime) ── */}
          <section className={`${mobileShowChat && activeRoom ? 'flex' : 'hidden md:flex'} flex-1 flex-col min-w-0 bg-[#FDFBF7] overflow-hidden`}>
            {!activeRoom ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-stone-400">
                <MessageCircle className="w-14 h-14 mb-3 opacity-30 text-[#E58A2B]" />
                <h3 className="text-base font-black text-[#24140E]">เลือกห้องแชททางด้านซ้าย</h3>
                <p className="text-xs text-stone-500 mt-1 max-w-sm">
                  หรือกลับไปที่ชั้นวางหนังสือหน้าหลักเพื่อเลือกหนังสือและกด &ldquo;ทักแชทนัดรับ&rdquo;
                </p>
              </div>
            ) : (
              <>
                {/* Active Chat Header */}
                <div className="p-3 sm:p-4 bg-[#24140E] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 border-b border-[#3D2517]">
                  <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                    {/* Mobile Back to Rooms Button */}
                    <button
                      type="button"
                      onClick={() => setMobileShowChat(false)}
                      className="md:hidden p-2 rounded-xl bg-[#1D100A] hover:bg-[#2A180F] border border-[#4A2D1C] text-amber-300 shrink-0"
                      title="กลับไปรายการห้องแชท"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <img
                      src={activeRoom.coverUrl}
                      alt={activeRoom.bookTitle}
                      className="w-9 h-12 sm:w-10 sm:h-13 rounded-lg object-cover shrink-0 border border-amber-400/30"
                    />
                    <div className="min-w-0">
                      <h3 className="text-sm font-black text-white truncate">
                        {activeRoom.bookTitle}
                      </h3>
                      <p className="text-[11px] text-amber-300 flex items-center gap-1.5">
                        <UserIcon className="w-3 h-3" />
                        <span className="truncate">คู่สนทนา: {activeRoom.partnerName}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {/* ปุ่มยืนยันการส่งมอบ (แสดงเฉพาะเจ้าของโพสต์) / ป้ายสถานะสำหรับผู้ทักแชท */}
                    {(() => {
                      const bookInState = books.find((b) => String(b.id) === String(activeRoom.bookId));
                      const bookOwnerId =
                        bookInState?.user_id || bookInState?.sellerId || bookInState?.seller?.id || '';
                      const isBookOwner = Boolean(
                        currentUser?.id && bookOwnerId && String(bookOwnerId) === String(currentUser.id)
                      );
                      const isCompleted =
                        bookInState?.status === 'completed' || bookInState?.status === 'swapped';

                      if (isCompleted) {
                        return (
                          <span className="inline-flex items-center gap-1.5 text-[11px] px-3 py-1.5 rounded-full bg-emerald-600/30 text-emerald-300 border border-emerald-500/50 font-bold">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                            <span>ส่งมอบสำเร็จแล้ว</span>
                          </span>
                        );
                      }

                      if (isBookOwner) {
                        return (
                          <button
                            type="button"
                            onClick={handleConfirmDeliveryFromChat}
                            className="inline-flex items-center gap-1.5 text-xs px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-white font-bold shadow-md transition-all border border-emerald-400/30"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>ยืนยันการส่งมอบสำเร็จ</span>
                          </button>
                        );
                      }

                      return (
                        <span className="inline-flex items-center gap-1.5 text-[11px] px-3 py-1.5 rounded-full bg-amber-500/20 text-amber-200 border border-amber-400/40 font-bold">
                          <span className="w-2 h-2 rounded-full bg-amber-400" />
                          <span>พร้อมส่งต่อ</span>
                        </span>
                      );
                    })()}

                    <span className="hidden md:inline-flex items-center gap-1.5 text-[10px] px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      Live Realtime
                    </span>
                  </div>
                </div>

                {/* RSU Meet-up Spot Quick Bar */}
                <div className="px-3 sm:px-4 py-2 bg-[#FAF5E8] border-b border-[#E5D3B8] flex items-center gap-1.5 sm:gap-2 flex-wrap text-xs">
                  <span className="font-bold text-[#24140E] flex items-center gap-1 shrink-0 text-[11px] sm:text-xs">
                    <MapPin className="w-3.5 h-3.5 text-[#E58A2B]" />
                    <span className="hidden sm:inline">ปักหมุดนัดรับใน ม.รังสิต:</span>
                    <span className="sm:hidden">จุดนัดรับ:</span>
                  </span>
                  <select
                    value={selectedSpot}
                    onChange={(e) => setSelectedSpot(e.target.value)}
                    className="flex-1 sm:flex-none min-w-[140px] max-w-full py-1 px-2 rounded-lg border border-[#D5B892] bg-white text-[11px] text-black focus:outline-none focus:border-[#E58A2B]"
                  >
                    {RSU_MEETING_SPOTS.map((spot) => (
                      <option key={spot} value={spot}>
                        {spot}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={meetTime}
                    onChange={(e) => setMeetTime(e.target.value)}
                    placeholder="เช่น 15:00 น."
                    className="w-24 py-1 px-2 rounded-lg border border-[#D5B892] bg-white text-[11px] text-black focus:outline-none focus:border-[#E58A2B]"
                  />
                  <button
                    type="button"
                    onClick={handleSendMeetupSpot}
                    disabled={sending}
                    className="px-3 py-1 rounded-lg bg-[#E58A2B] hover:bg-[#C97217] text-white font-bold text-[11px] shadow transition-colors disabled:opacity-50"
                  >
                    ส่งจุดนัดรับเข้าแชท 📍
                  </button>
                </div>

                {/* Messages History (100% Real User to Real User) */}
                <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-3">
                  {activeMessages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center text-stone-400 py-10">
                      <Sparkles className="w-9 h-9 mb-2 text-[#E58A2B] opacity-50" />
                      <p className="text-xs font-bold text-stone-600">
                        เริ่มต้นสนทนากับ {activeRoom.partnerName}
                      </p>
                      <p className="text-[11px] text-stone-400 mt-1">
                        พิมพ์ข้อความทักทาย หรือเลือกจุดนัดรับด้านบนเพื่อส่งหาคู่สนทนาได้เลย
                      </p>
                    </div>
                  ) : (
                    activeMessages.map((msg) => {
                      const isMine = msg.sender_id === currentUser.id;
                      return (
                        <div
                          key={msg.id}
                          className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                        >
                          <span className="text-[10px] font-semibold text-stone-500 mb-1 px-1">
                            {isMine ? `${msg.sender_name} (คุณ)` : `${msg.sender_name}`}
                          </span>
                          <div
                            className={`max-w-[80%] sm:max-w-[70%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed shadow-sm ${
                              isMine
                                ? 'bg-gradient-to-r from-[#E58A2B] to-[#C97217] text-white rounded-tr-none'
                                : 'bg-white text-[#24140E] border border-[#E5D3B8] rounded-tl-none'
                            }`}
                          >
                            <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                          </div>
                          <span className="text-[10px] text-stone-400 mt-1 px-1 flex items-center gap-1">
                            <Clock className="w-2.5 h-2.5" />
                            {formatTime(msg.created_at)}
                            {isMine && (
                              <span className="flex items-center gap-0.5 ml-1">
                                {msg.is_read ? (
                                  <span className="text-emerald-600 font-bold flex items-center gap-0.5" title="อ่านแล้ว">
                                    <CheckCircle2 className="w-2.5 h-2.5" />
                                    <span>อ่านแล้ว</span>
                                  </span>
                                ) : (
                                  <span className="text-stone-400 flex items-center gap-0.5" title="ส่งแล้ว">
                                    <Check className="w-2.5 h-2.5" />
                                    <span>ส่งแล้ว</span>
                                  </span>
                                )}
                              </span>
                            )}
                          </span>
                        </div>
                      );
                    })
                  )}

                  <div ref={messagesEndRef} />
                </div>

                {/* Message Input Bar */}
                <form
                  onSubmit={handleFormSubmit}
                  className="p-3 sm:p-4 bg-white border-t border-[#E5D3B8] flex items-center gap-2.5"
                >
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder={`พิมพ์ข้อความคุยกับ ${activeRoom.partnerName}...`}
                    className="flex-1 px-4 py-2.5 rounded-full border border-stone-300 bg-stone-50 text-xs sm:text-sm text-black placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#E58A2B]/40 focus:border-[#E58A2B]"
                  />
                  <button
                    type="submit"
                    disabled={sending || !inputText.trim()}
                    className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#E58A2B] to-[#C97217] hover:from-[#d67b1f] hover:to-[#b66512] text-white text-xs sm:text-sm font-bold shadow-md flex items-center gap-1.5 disabled:opacity-50 transition-all"
                  >
                    <Send className="w-4 h-4" />
                    <span className="hidden sm:inline">ส่งข้อความ</span>
                  </button>
                </form>
              </>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
