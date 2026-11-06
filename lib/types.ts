export type ListingType = 'sale' | 'swap' | 'free';

export type BookCondition = 'like_new' | 'good' | 'fair';

export type BookStatus = 'available' | 'reserved' | 'completed';

export type UserRole = 'student' | 'admin' | 'faculty';

export interface User {
  id: string;
  name: string;
  email: string;
  studentId: string;
  faculty: string;
  department: string;
  campus: string;
  avatar: string;
  role: UserRole; // 'student' | 'admin' | 'faculty'
  roleTitle?: string; // e.g. "นักศึกษา", "ผู้ดูแลระบบกลาง", "อาจารย์ประจำวิชา"
  phone?: string;
  lineId?: string;
  isVerified: boolean;
  rating: number;
  reviewsCount: number;
  joinedDate: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  edition?: string;
  courseCode: string; // e.g. DIT205, INT101
  courseName?: string;
  faculty: string;
  department?: string;
  category: string;
  type: ListingType;
  price: number; // 0 for free or swap
  originalPrice: number;
  condition: BookCondition;
  description: string;
  imageUrl: string;
  additionalImages?: string[];
  exchangeFor?: string;
  campus: string;
  meetingPoints: string[];
  sellerId: string;
  seller?: User;
  status: BookStatus;
  views: number;
  likes: number;
  isRecommendedByFaculty?: boolean; // pinned by professor/library
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  timestamp: string;
  isSystem?: boolean;
  meetupProposal?: {
    location: string;
    date: string;
    time: string;
    status: 'pending' | 'accepted' | 'declined';
  };
}

export interface ChatConversation {
  id: string;
  bookId: string;
  book?: Book;
  participantIds: string[];
  participants?: User[];
  messages: ChatMessage[];
  lastMessage?: string;
  lastMessageTimestamp: string;
  unreadCount?: number;
}

export interface SwapInProcess {
  id: string;
  partnerName: string;
  partnerAvatar: string;
  yourBookTitle: string;
  yourBookCover: string;
  theirBookTitle: string;
  theirBookCover: string;
  status: 'In Discussion' | 'Scheduled' | 'Ready for Pickup';
  meetingPoint: string;
  meetingTime: string;
}
