'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import CategoryPills from '@/components/CategoryPills';
import BookCard from '@/components/BookCard';
import BookDetailModal from '@/components/BookDetailModal';
import NewListingModal from '@/components/NewListingModal';
import ChatModal from '@/components/ChatModal';
import AuthModal from '@/components/AuthModal';
import ProfileModal from '@/components/ProfileModal';
import FilterDrawer from '@/components/FilterDrawer';
import { Book, User, SwapInProcess } from '@/lib/types';
import { useAuth } from '@/lib/authContext';
import { ArrowRight, BookOpen, Sparkles, Filter, RefreshCw, Repeat, PlusCircle, ShieldAlert, GraduationCap, ShieldCheck } from 'lucide-react';
import { CAMPUS_LOCATIONS } from '@/lib/mockData';

export default function HomePage() {
  const { currentUser, setCurrentUser } = useAuth();
  const [books, setBooks] = useState<Book[]>([]);
  const [activeSwap, setActiveSwap] = useState<SwapInProcess | null>(null);
  const [loading, setLoading] = useState(true);

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedFaculty, setSelectedFaculty] = useState('ทั้งหมด (All Faculties)');
  const [selectedCampus, setSelectedCampus] = useState(CAMPUS_LOCATIONS[0]);
  const [currentTab, setCurrentTab] = useState('home');

  // Modal states
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [isNewListingOpen, setIsNewListingOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [activeChatId, setActiveChatId] = useState<string | undefined>(undefined);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);

  // Load books & active swap
  const fetchData = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (searchQuery) params.set('q', searchQuery);
      if (selectedCategory && selectedCategory !== 'All') params.set('category', selectedCategory);
      if (selectedFaculty && !selectedFaculty.includes('ทั้งหมด')) params.set('faculty', selectedFaculty);
      if (selectedType && selectedType !== 'all') params.set('type', selectedType);

      const res = await fetch(`/api/books?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setBooks(data.books);
      }

      const swapRes = await fetch('/api/swap');
      const swapData = await swapRes.json();
      if (swapData.success) {
        setActiveSwap(swapData.swap);
      }
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [searchQuery, selectedCategory, selectedFaculty, selectedType]);

  const handleCreateBook = async (bookData: any) => {
    const res = await fetch('/api/books', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...bookData,
        sellerId: currentUser?.id || 'user-me',
      }),
    });
    const data = await res.json();
    if (!data.success) {
      throw new Error(data.error || 'ไม่สามารถลงประกาศได้');
    }
    fetchData();
  };

  const handleUpdateBookStatus = async (bookId: string, status: Book['status']) => {
    try {
      const res = await fetch(`/api/books/${bookId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (data.success) {
        setBooks((prev) => prev.map((b) => (b.id === bookId ? { ...b, status } : b)));
        if (selectedBook && selectedBook.id === bookId) {
          setSelectedBook((prev) => (prev ? { ...prev, status } : null));
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteBook = async (bookId: string) => {
    if (!confirm('คุณต้องการลบประกาศนี้ใช่หรือไม่?')) return;
    try {
      const res = await fetch(`/api/books/${bookId}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setBooks((prev) => prev.filter((b) => b.id !== bookId));
        if (selectedBook?.id === bookId) {
          setSelectedBook(null);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleStartChatWithSeller = async (book: Book) => {
    setSelectedBook(null);
    try {
      const res = await fetch('/api/chats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          buyerId: currentUser?.id || 'user-me',
          sellerId: book.sellerId,
          bookId: book.id,
        }),
      });
      const data = await res.json();
      if (data.success && data.chat) {
        setActiveChatId(data.chat.id);
        setIsChatOpen(true);
      }
    } catch (err) {
      console.error(err);
      setIsChatOpen(true);
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedType('all');
    setSelectedFaculty('ทั้งหมด (All Faculties)');
  };

  const isFiltering =
    Boolean(searchQuery.trim()) ||
    selectedCategory !== 'All' ||
    selectedType !== 'all' ||
    !selectedFaculty.includes('ทั้งหมด');

  const recommendedBooks = books.slice(0, 7);
  const newBooks = books.slice(4, 11);
  const trendingBooks = books.slice(2, 9);
  const textbookBooks = books.filter(
    (b) => b.category === 'Textbooks' || b.category.includes('ตำรา') || Boolean(b.courseCode)
  );
  const myBooks = books.filter((b) => b.sellerId === currentUser?.id);

  return (
    <div className="min-h-screen flex bg-[#080d0b] text-slate-100 selection:bg-emerald-500 selection:text-slate-950">
      {/* Sidebar - Desktop */}
      <div className="hidden md:block">
        <Sidebar
          currentTab={currentTab}
          onTabChange={(tab) => {
            setCurrentTab(tab);
            if (tab === 'messages') setIsChatOpen(true);
            if (tab === 'profile') setIsProfileOpen(true);
          }}
          currentUser={currentUser}
          activeSwap={activeSwap}
          onOpenNewListing={() => setIsNewListingOpen(true)}
          onOpenChat={(chatId) => {
            setActiveChatId(chatId);
            setIsChatOpen(true);
          }}
          onOpenProfile={() => setIsProfileOpen(true)}
          onOpenAuth={() => setIsAuthOpen(true)}
        />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedCampus={selectedCampus}
          onCampusChange={setSelectedCampus}
          currentUser={currentUser}
          onOpenAuth={() => setIsAuthOpen(true)}
          onOpenProfile={() => setIsProfileOpen(true)}
          onOpenFilterDrawer={() => setIsFilterDrawerOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-8">
          {/* Quick Access Badges for Group Permissions & Key Views */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Link
              href="/login"
              className="p-3.5 bg-[#101713] rounded-2xl border border-emerald-900/60 hover:border-emerald-500 hover:bg-[#15211a] transition-all flex items-center justify-between group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 group-hover:scale-105 transition-transform">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white group-hover:text-emerald-300">
                    เข้าสู่ระบบตามสิทธิ์กลุ่มผู้ใช้
                  </div>
                  <div className="text-[11px] text-slate-400">
                    นักศึกษา • อาจารย์/หอสมุด • แอดมิน
                  </div>
                </div>
              </div>
              <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950 px-2.5 py-1 rounded-lg border border-emerald-800">
                สลับสิทธิ์ ➜
              </span>
            </Link>

            <Link
              href="/swaps"
              className="p-3.5 bg-[#101713] rounded-2xl border border-emerald-900/60 hover:border-blue-500 hover:bg-[#15211a] transition-all flex items-center justify-between group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 group-hover:scale-105 transition-transform">
                  <Repeat className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white group-hover:text-blue-300">
                    การแลกเปลี่ยนและนัดรับ (Swaps)
                  </div>
                  <div className="text-[11px] text-slate-400">
                    ติดตามสถานะรับส่งหนังสือในมหาวิทยาลัย
                  </div>
                </div>
              </div>
              <span className="text-[10px] font-bold text-blue-400 bg-blue-950 px-2.5 py-1 rounded-lg border border-blue-800">
                ดูสถานะ ➜
              </span>
            </Link>

            <Link
              href="/create-listing"
              className="p-3.5 bg-[#101713] rounded-2xl border border-emerald-900/60 hover:border-emerald-500 hover:bg-[#15211a] transition-all flex items-center justify-between group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 group-hover:scale-105 transition-transform">
                  <PlusCircle className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white group-hover:text-emerald-300">
                    ลงประกาศหนังสือเรียน
                  </div>
                  <div className="text-[11px] text-slate-400">
                    ส่งต่อ 3 รูปแบบ: ขาย / แลก / แจกฟรี
                  </div>
                </div>
              </div>
              <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950 px-2.5 py-1 rounded-lg border border-emerald-800">
                ลงประกาศ ➜
              </span>
            </Link>
          </div>

          {/* Categories and Transaction Type filters */}
          <CategoryPills
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            selectedType={selectedType}
            onSelectType={setSelectedType}
            selectedFaculty={selectedFaculty}
            onSelectFaculty={setSelectedFaculty}
          />

          {/* Active Filter Indicators */}
          {isFiltering && (
            <div className="flex items-center justify-between bg-[#101713] px-4 py-2.5 rounded-2xl border border-emerald-900/60">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <span className="font-bold text-emerald-400">ผลการค้นหา:</span>
                <span>พบ {books.length} เล่มที่ตรงกับเงื่อนไข</span>
                {searchQuery && (
                  <span className="bg-[#080d0b] text-emerald-300 px-2 py-0.5 rounded-md font-mono text-[11px] border border-emerald-950">
                    &quot;{searchQuery}&quot;
                  </span>
                )}
                {selectedCategory !== 'All' && (
                  <span className="bg-emerald-950 text-emerald-400 px-2 py-0.5 rounded-md text-[11px] font-semibold border border-emerald-800">
                    หมวด: {selectedCategory}
                  </span>
                )}
                {selectedType !== 'all' && (
                  <span className="bg-blue-950 text-blue-300 px-2 py-0.5 rounded-md text-[11px] font-semibold border border-blue-800">
                    ประเภท: {selectedType === 'sale' ? 'ซื้อขาย' : selectedType === 'swap' ? 'แลกเปลี่ยน' : 'แจกฟรี'}
                  </span>
                )}
              </div>
              <button
                onClick={handleResetFilters}
                className="text-xs font-semibold text-rose-400 hover:text-rose-300 underline"
              >
                ล้างการค้นหา
              </button>
            </div>
          )}

          {/* Search Result Grid or Default Multi-Section View */}
          {isFiltering ? (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-white">
                รายการหนังสือที่ตรงกับเงื่อนไข ({books.length})
              </h2>
              {books.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                  {books.map((book) => (
                    <BookCard
                      key={book.id}
                      book={book}
                      onSelect={(b) => setSelectedBook(b)}
                    />
                  ))}
                </div>
              ) : (
                <div className="bg-[#101713] rounded-3xl p-12 text-center border border-emerald-950 space-y-3">
                  <BookOpen className="w-12 h-12 text-slate-600 mx-auto" />
                  <h3 className="text-base font-bold text-slate-300">ไม่พบหนังสือตามเงื่อนไขที่ค้นหา</h3>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto">
                    ลองเปลี่ยนคำค้นหา หรือค้นหาด้วยรหัสวิชาอื่น เช่น DIT205, DIT204, ENG210
                  </p>
                  <button
                    onClick={handleResetFilters}
                    className="px-4 py-2 bg-emerald-500 text-slate-950 text-xs font-bold rounded-xl hover:bg-emerald-400 transition-colors shadow-glow-sm"
                  >
                    ดูหนังสือทั้งหมด
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* Default Dashboard View */
            <div className="space-y-9">
              {/* Section 1: Recommended for you */}
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm md:text-base font-bold text-white tracking-tight flex items-center gap-1.5">
                    <span>Recommended for you</span>
                    <span className="text-emerald-400 text-xs font-normal">หนังสือแนะนำ</span>
                  </h2>
                  <button
                    onClick={() => setSelectedCategory('All')}
                    className="text-slate-400 hover:text-emerald-400 transition-colors"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3.5">
                  {recommendedBooks.map((book) => (
                    <BookCard
                      key={book.id}
                      book={book}
                      onSelect={(b) => setSelectedBook(b)}
                    />
                  ))}
                </div>
              </section>

              {/* Section 2: New books */}
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm md:text-base font-bold text-white tracking-tight flex items-center gap-1.5">
                    <span>New books</span>
                    <span className="text-emerald-400 text-xs font-normal">หนังสือมาใหม่</span>
                  </h2>
                  <button
                    onClick={() => setSelectedType('sale')}
                    className="text-slate-400 hover:text-emerald-400 transition-colors"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3.5">
                  {newBooks.map((book) => (
                    <BookCard
                      key={`new-${book.id}`}
                      book={book}
                      onSelect={(b) => setSelectedBook(b)}
                    />
                  ))}
                </div>
              </section>

              {/* Section 3: Trending books */}
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm md:text-base font-bold text-white tracking-tight flex items-center gap-1.5">
                    <span>Trending books</span>
                    <span className="text-emerald-400 text-xs font-normal">กำลังเป็นที่ต้องการ</span>
                  </h2>
                  <button
                    onClick={() => setSelectedType('swap')}
                    className="text-slate-400 hover:text-emerald-400 transition-colors"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3.5">
                  {trendingBooks.map((book) => (
                    <BookCard
                      key={`trend-${book.id}`}
                      book={book}
                      onSelect={(b) => setSelectedBook(b)}
                    />
                  ))}
                </div>
              </section>

              {/* Section 4: University Course Textbooks (DIT204, DIT205, etc.) */}
              <section className="space-y-3 bg-[#101713] p-5 sm:p-6 rounded-3xl border border-emerald-900/60 shadow-xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                      <Sparkles className="w-4 h-4" />
                    </span>
                    <div>
                      <h2 className="text-sm sm:text-base font-bold text-white tracking-tight">
                        ตำราและหนังสือเรียนตามรหัสวิชา (Course Textbooks)
                      </h2>
                      <p className="text-[11px] text-slate-400">
                        ส่งต่อหนังสือเรียนมือสองตรงตามหลักสูตร ช่วยประหยัดค่าใช้จ่าย 30–70%
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedCategory('Textbooks (ตำราเรียน)')}
                    className="text-xs font-semibold text-emerald-400 hover:underline flex items-center gap-1"
                  >
                    ดูตำราทั้งหมด <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5 pt-2">
                  {textbookBooks.map((book) => (
                    <BookCard
                      key={`textbook-${book.id}`}
                      book={book}
                      onSelect={(b) => setSelectedBook(b)}
                    />
                  ))}
                </div>
              </section>
            </div>
          )}
        </main>
      </div>

      {/* Mobile Floating Action Button (ลงประกาศ) */}
      <div className="md:hidden fixed bottom-5 right-5 z-40">
        <Link
          href="/create-listing"
          className="w-13 h-13 rounded-full bg-emerald-500 text-slate-950 shadow-glow-sm flex items-center justify-center p-3 font-bold text-lg"
        >
          ＋
        </Link>
      </div>

      {/* Modals */}
      <BookDetailModal
        book={selectedBook}
        currentUser={currentUser}
        onClose={() => setSelectedBook(null)}
        onStartChat={handleStartChatWithSeller}
        onUpdateStatus={handleUpdateBookStatus}
        onDeleteBook={handleDeleteBook}
      />

      <NewListingModal
        isOpen={isNewListingOpen}
        onClose={() => setIsNewListingOpen(false)}
        onSubmit={handleCreateBook}
        currentCampus={selectedCampus}
      />

      <ChatModal
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        currentUser={currentUser}
        initialChatId={activeChatId}
        onSwapUpdated={fetchData}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          fetchData();
        }}
      />

      <ProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        currentUser={currentUser}
        myBooks={myBooks}
        onLogout={() => {
          setIsAuthOpen(true);
        }}
        onDeleteBook={handleDeleteBook}
        onSelectBook={(book) => setSelectedBook(book)}
      />

      <FilterDrawer
        isOpen={isFilterDrawerOpen}
        onClose={() => setIsFilterDrawerOpen(false)}
        selectedFaculty={selectedFaculty}
        onFacultyChange={setSelectedFaculty}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        selectedType={selectedType}
        onTypeChange={setSelectedType}
        onReset={handleResetFilters}
      />
    </div>
  );
}
