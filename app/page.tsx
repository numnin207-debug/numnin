'use client';

import React, { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import CategoryPills from '@/components/CategoryPills';
import BookCard from '@/components/BookCard';
import BookDetailModal from '@/components/BookDetailModal';
import NewListingModal from '@/components/NewListingModal';
import ChatModal from '@/components/ChatModal';
import AuthModal from '@/components/AuthModal';
import ProfileModal from '@/components/ProfileModal';
import ProjectDocModal from '@/components/ProjectDocModal';
import FilterDrawer from '@/components/FilterDrawer';
import { Book, User, SwapInProcess } from '@/lib/types';
import { ArrowRight, BookOpen, Sparkles, Filter, AlertCircle, RefreshCw } from 'lucide-react';
import { CAMPUS_LOCATIONS } from '@/lib/mockData';

export default function HomePage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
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
  const [isProjectDocOpen, setIsProjectDocOpen] = useState(false);
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);

  // Load initial data
  const fetchData = async () => {
    try {
      setLoading(true);
      // Fetch books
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

      // Fetch active swap
      const swapRes = await fetch('/api/swap');
      const swapData = await swapRes.json();
      if (swapData.success) {
        setActiveSwap(swapData.swap);
      }

      // Fetch current user or default user
      if (!currentUser) {
        const usersRes = await fetch('/api/auth');
        const usersData = await usersRes.json();
        if (usersData.success && usersData.users.length > 0) {
          setCurrentUser(usersData.users[0]); // default to Nithicha (You)
        }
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

  // Handle book creation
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

  // Handle status update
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

  // Handle book deletion
  const handleDeleteBook = async (bookId: string) => {
    if (!confirm('คุณต้องการลบประกาศนี้ใช่หรือไม่?')) return;
    try {
      const res = await fetch(`/api/books/${bookId}`, {
        method: 'DELETE',
      });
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

  // Start chat from book details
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
      console.error('Failed to create/open chat', err);
      setIsChatOpen(true);
    }
  };

  // Reset filters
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

  // Groups for section rendering (matching reference image)
  const recommendedBooks = books.slice(0, 7);
  const newBooks = books.slice(4, 11);
  const trendingBooks = books.slice(2, 9);
  const textbookBooks = books.filter((b) => b.category === 'Textbooks' || b.category.includes('ตำรา') || Boolean(b.courseCode));

  const myBooks = books.filter((b) => b.sellerId === currentUser?.id);

  return (
    <div className="min-h-screen flex bg-[#f5f8f6]">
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
          onOpenProjectDoc={() => setIsProjectDocOpen(true)}
          onOpenFilterDrawer={() => setIsFilterDrawerOpen(true)}
        />

        <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto space-y-8">
          {/* Categories and Type selector */}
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
            <div className="flex items-center justify-between bg-white px-4 py-2.5 rounded-2xl border border-emerald-100 shadow-xs">
              <div className="flex items-center gap-2 text-xs text-slate-700">
                <span className="font-bold text-emerald-800">ผลการค้นหา:</span>
                <span>พบ {books.length} เล่มที่ตรงกับเงื่อนไข</span>
                {searchQuery && (
                  <span className="bg-slate-100 px-2 py-0.5 rounded-md font-mono text-[11px]">
                    &quot;{searchQuery}&quot;
                  </span>
                )}
                {selectedCategory !== 'All' && (
                  <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-md text-[11px] font-semibold">
                    หมวด: {selectedCategory}
                  </span>
                )}
                {selectedType !== 'all' && (
                  <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md text-[11px] font-semibold">
                    ประเภท: {selectedType === 'sale' ? 'ซื้อขาย' : selectedType === 'swap' ? 'แลกเปลี่ยน' : 'แจกฟรี'}
                  </span>
                )}
              </div>
              <button
                onClick={handleResetFilters}
                className="text-xs font-semibold text-rose-600 hover:text-rose-700 underline"
              >
                ล้างการค้นหา
              </button>
            </div>
          )}

          {/* If Search / Filter is active: show single comprehensive grid */}
          {isFiltering ? (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-slate-900">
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
                <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 space-y-3">
                  <BookOpen className="w-12 h-12 text-slate-300 mx-auto" />
                  <h3 className="text-base font-bold text-slate-700">ไม่พบหนังสือตามเงื่อนไขที่ค้นหา</h3>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    ลองเปลี่ยนคำค้นหา หรือค้นหาด้วยรหัสวิชาอื่น เช่น DIT205, DIT204, ENG210
                  </p>
                  <button
                    onClick={handleResetFilters}
                    className="px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl hover:bg-emerald-700 transition-colors"
                  >
                    ดูหนังสือทั้งหมด
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* Default Dashboard View matching reference image exactly */
            <div className="space-y-9">
              {/* Section 1: Recommended for you */}
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm md:text-base font-bold text-slate-900 tracking-tight">
                    Recommended for you
                  </h2>
                  <button
                    onClick={() => setSelectedCategory('All')}
                    className="text-slate-400 hover:text-slate-800 transition-colors"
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
                  <h2 className="text-sm md:text-base font-bold text-slate-900 tracking-tight">
                    New books
                  </h2>
                  <button
                    onClick={() => setSelectedType('sale')}
                    className="text-slate-400 hover:text-slate-800 transition-colors"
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
                  <h2 className="text-sm md:text-base font-bold text-slate-900 tracking-tight">
                    Trending books
                  </h2>
                  <button
                    onClick={() => setSelectedType('swap')}
                    className="text-slate-400 hover:text-slate-800 transition-colors"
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

              {/* Section 4: Textbooks & University Handbooks (DIT204, DIT205, etc.) */}
              <section className="space-y-3 bg-white/70 backdrop-blur-xs p-5 rounded-3xl border border-emerald-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 rounded-xl bg-emerald-100 text-emerald-800">
                      <Sparkles className="w-4 h-4" />
                    </span>
                    <div>
                      <h2 className="text-sm md:text-base font-bold text-slate-900 tracking-tight">
                        ตำราและหนังสือเรียนตามรหัสวิชา (Course Textbooks)
                      </h2>
                      <p className="text-[11px] text-slate-500">
                        ส่งต่อหนังสือเรียนมือสองตรงตามหลักสูตร ช่วยประหยัดค่าใช้จ่าย 30-70%
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedCategory('Textbooks (ตำราเรียน)')}
                    className="text-xs font-semibold text-emerald-700 hover:underline flex items-center gap-1"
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
        <button
          onClick={() => setIsNewListingOpen(true)}
          className="w-13 h-13 rounded-full bg-emerald-600 text-white shadow-lg flex items-center justify-center p-3 font-bold"
        >
          ＋
        </button>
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

      <ProjectDocModal
        isOpen={isProjectDocOpen}
        onClose={() => setIsProjectDocOpen(false)}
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
