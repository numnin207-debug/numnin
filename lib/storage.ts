import fs from 'fs';
import path from 'path';
import { Book, User, ChatConversation, SwapInProcess } from './types';
import { INITIAL_BOOKS, INITIAL_USERS, INITIAL_CHATS, INITIAL_SWAP_PROCESS } from './mockData';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

interface Database {
  books: Book[];
  users: User[];
  chats: ChatConversation[];
  activeSwap: SwapInProcess | null;
}

function ensureDb(): Database {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!fs.existsSync(DB_FILE)) {
    const initialDb: Database = {
      books: INITIAL_BOOKS,
      users: INITIAL_USERS,
      chats: INITIAL_CHATS,
      activeSwap: INITIAL_SWAP_PROCESS,
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2), 'utf-8');
    return initialDb;
  }

  try {
    const data = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading DB, resetting to initial', err);
    const initialDb: Database = {
      books: INITIAL_BOOKS,
      users: INITIAL_USERS,
      chats: INITIAL_CHATS,
      activeSwap: INITIAL_SWAP_PROCESS,
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2), 'utf-8');
    return initialDb;
  }
}

function saveDb(db: Database) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
}

export function getBooks(query?: {
  q?: string;
  category?: string;
  faculty?: string;
  type?: string;
  courseCode?: string;
  status?: string;
}): Book[] {
  const db = ensureDb();
  let list = [...db.books];

  // Populate seller
  list = list.map((b) => ({
    ...b,
    seller: db.users.find((u) => u.id === b.sellerId) || db.users[0],
  }));

  if (!query) return list;

  if (query.q) {
    const search = query.q.toLowerCase().trim();
    list = list.filter(
      (b) =>
        b.title.toLowerCase().includes(search) ||
        b.author.toLowerCase().includes(search) ||
        b.courseCode.toLowerCase().includes(search) ||
        (b.courseName && b.courseName.toLowerCase().includes(search)) ||
        b.description.toLowerCase().includes(search)
    );
  }

  if (query.category && query.category !== 'All' && !query.category.includes('All')) {
    list = list.filter((b) => b.category.toLowerCase().includes(query.category!.toLowerCase()));
  }

  if (query.faculty && !query.faculty.includes('ทั้งหมด') && !query.faculty.includes('All')) {
    list = list.filter((b) => b.faculty === query.faculty);
  }

  if (query.type && query.type !== 'all') {
    list = list.filter((b) => b.type === query.type);
  }

  if (query.courseCode) {
    list = list.filter((b) =>
      b.courseCode.toLowerCase().includes(query.courseCode!.toLowerCase())
    );
  }

  if (query.status) {
    list = list.filter((b) => b.status === query.status);
  }

  return list;
}

export function getBookById(id: string): Book | null {
  const db = ensureDb();
  const book = db.books.find((b) => b.id === id);
  if (!book) return null;
  return {
    ...book,
    seller: db.users.find((u) => u.id === book.sellerId) || db.users[0],
  };
}

export function createBook(bookData: Omit<Book, 'id' | 'createdAt' | 'views' | 'likes'>): Book {
  const db = ensureDb();
  const newBook: Book = {
    ...bookData,
    id: `book-${Date.now()}`,
    views: 1,
    likes: 0,
    createdAt: new Date().toISOString(),
  };

  db.books.unshift(newBook);
  saveDb(db);
  return newBook;
}

export function updateBookStatus(id: string, status: Book['status']): Book | null {
  const db = ensureDb();
  const index = db.books.findIndex((b) => b.id === id);
  if (index === -1) return null;
  db.books[index].status = status;
  saveDb(db);
  return db.books[index];
}

export function deleteBook(id: string): boolean {
  const db = ensureDb();
  const len = db.books.length;
  db.books = db.books.filter((b) => b.id !== id);
  if (db.books.length !== len) {
    saveDb(db);
    return true;
  }
  return false;
}

export function getUsers(): User[] {
  const db = ensureDb();
  return db.users;
}

export function getUserById(id: string): User | null {
  const db = ensureDb();
  return db.users.find((u) => u.id === id) || null;
}

export function getUserByEmail(email: string): User | null {
  const db = ensureDb();
  return db.users.find((u) => u.email.toLowerCase() === email.toLowerCase()) || null;
}

export function createUser(userData: Omit<User, 'id' | 'joinedDate' | 'rating' | 'reviewsCount'>): User {
  const db = ensureDb();
  const newUser: User = {
    ...userData,
    id: `user-${Date.now()}`,
    rating: 5.0,
    reviewsCount: 0,
    joinedDate: new Date().toLocaleDateString('th-TH', { month: 'long', year: 'numeric' }),
  };
  db.users.push(newUser);
  saveDb(db);
  return newUser;
}

export function getChats(userId: string): ChatConversation[] {
  const db = ensureDb();
  const userChats = db.chats.filter((c) => c.participantIds.includes(userId));

  return userChats.map((c) => {
    const book = db.books.find((b) => b.id === c.bookId);
    const participants = db.users.filter((u) => c.participantIds.includes(u.id));
    return {
      ...c,
      book,
      participants,
    };
  });
}

export function getChatById(chatId: string): ChatConversation | null {
  const db = ensureDb();
  const c = db.chats.find((x) => x.id === chatId);
  if (!c) return null;
  return {
    ...c,
    book: db.books.find((b) => b.id === c.bookId),
    participants: db.users.filter((u) => c.participantIds.includes(u.id)),
  };
}

export function addMessageToChat(
  chatId: string,
  senderId: string,
  text: string,
  meetupProposal?: any
): ChatConversation | null {
  const db = ensureDb();
  const chatIndex = db.chats.findIndex((c) => c.id === chatId);
  if (chatIndex === -1) return null;

  const newMessage = {
    id: `msg-${Date.now()}`,
    senderId,
    text,
    timestamp: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }),
    meetupProposal,
  };

  db.chats[chatIndex].messages.push(newMessage);
  db.chats[chatIndex].lastMessage = text;
  db.chats[chatIndex].lastMessageTimestamp = 'เมื่อสักครู่';

  // If there's an accepted meetup proposal, update active swap widget
  if (meetupProposal && meetupProposal.status === 'accepted') {
    const chat = db.chats[chatIndex];
    const book = db.books.find((b) => b.id === chat.bookId);
    const partner = db.users.find((u) => u.id !== senderId);
    if (book && partner) {
      db.activeSwap = {
        id: `swap-${Date.now()}`,
        partnerName: partner.name,
        partnerAvatar: partner.avatar,
        yourBookTitle: book.title,
        yourBookCover: book.imageUrl,
        theirBookTitle: book.exchangeFor || 'หนังสือแลกเปลี่ยน',
        theirBookCover: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=200&q=80',
        status: 'Scheduled',
        meetingPoint: meetupProposal.location,
        meetingTime: `${meetupProposal.date} ${meetupProposal.time}`,
      };
    }
  }

  saveDb(db);
  return db.chats[chatIndex];
}

export function createOrFindChat(userId1: string, userId2: string, bookId: string): ChatConversation {
  const db = ensureDb();
  const existing = db.chats.find(
    (c) =>
      c.bookId === bookId &&
      c.participantIds.includes(userId1) &&
      c.participantIds.includes(userId2)
  );

  if (existing) {
    return {
      ...existing,
      book: db.books.find((b) => b.id === existing.bookId),
      participants: db.users.filter((u) => existing.participantIds.includes(u.id)),
    };
  }

  const book = db.books.find((b) => b.id === bookId);
  const newChat: ChatConversation = {
    id: `chat-${Date.now()}`,
    bookId,
    participantIds: [userId1, userId2],
    messages: [
      {
        id: `msg-${Date.now()}`,
        senderId: userId1,
        text: `สวัสดีครับ/ค่ะ สนใจหนังสือ "${book ? book.title : 'เล่มนี้'}" สอบถามรายละเอียดการนัดรับในมหาวิทยาลัยครับ`,
        timestamp: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }),
      },
    ],
    lastMessage: `สนใจหนังสือ "${book ? book.title : 'เล่มนี้'}"`,
    lastMessageTimestamp: 'เมื่อสักครู่',
    unreadCount: 0,
  };

  db.chats.unshift(newChat);
  saveDb(db);

  return {
    ...newChat,
    book,
    participants: db.users.filter((u) => newChat.participantIds.includes(u.id)),
  };
}

export function getActiveSwap(): SwapInProcess | null {
  const db = ensureDb();
  return db.activeSwap;
}

export function updateActiveSwap(swap: SwapInProcess | null) {
  const db = ensureDb();
  db.activeSwap = swap;
  saveDb(db);
}

