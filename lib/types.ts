export type ListingType = 'sale' | 'swap' | 'free';

export type BookCondition = 'like_new' | 'good' | 'fair';

export type BookStatus = 'available' | 'reserved' | 'completed' | 'swapped';

export type UserRole = 'user' | 'student' | 'general' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string; // must end with @rsu.ac.th for students
  password?: string;
  studentId?: string;
  faculty?: string;
  department?: string;
  campus: string;
  avatar: string;
  role: UserRole; // 'student' | 'general' | 'admin'
  roleTitle?: string;
  phone?: string;
  lineId?: string;
  isVerified: boolean;
  isActive?: boolean;
  isBanned?: boolean;
  bannedReason?: string;
  rating: number;
  reviewsCount: number;
  joinedDate: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  edition?: string;
  courseCode: string; // e.g. DIT205, RSU101, ENG101
  courseName?: string;
  faculty: string;
  department?: string;
  category: 'หนังสือเรียน ม.รังสิต' | 'ตำราวิชาการ' | string;
  type: ListingType; // 'sale' | 'swap' | 'free'
  price: number; // 0 for free or swap
  originalPrice: number;
  condition: BookCondition;
  conditionPercent: number; // e.g. 95%, 85%, 75%
  description: string;
  imageUrl: string;
  additionalImages?: string[];
  exchangeFor?: string; // what the user wants in return for swap
  campus: string; // 'มหาวิทยาลัยรังสิต'
  meetingPoints: string[];
  sellerId: string;
  user_id?: string;
  seller?: User;
  status: BookStatus;
  views: number;
  likes: number;
  isRecommendedByFaculty?: boolean;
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

export interface AdminReport {
  id: string;
  reporterName: string;
  reporterEmail: string;
  targetType: 'book' | 'user';
  targetTitle: string;
  targetId: string;
  reason: string;
  detail: string;
  date: string;
  status: 'pending' | 'resolved' | 'dismissed';
}
