/**
 * Ghost FX Academy - Core Type Definitions
 */

export type UserRole = 'student' | 'admin';

export type PaymentStatus = 'unpaid' | 'pending_approval' | 'approved' | 'rejected';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  country: string;
  role: UserRole;
  paymentStatus: PaymentStatus;
  isVip: boolean;
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
  agreedToTerms: boolean;
  settings?: StudentSettings;
  completedLessons?: string[]; // array of lesson ids
  bookmarkedLessons?: string[];
  recentlyViewedLessons?: string[];
  latestReceipt?: PaymentReceipt | null;
  receipts?: PaymentReceipt[];
}

export interface StudentSettings {
  displayName: string;
  phone: string;
  country: string;
  theme: 'dark' | 'gold' | 'light';
  emailNotifications: boolean;
  liveClassAlerts: boolean;
  marketUpdates: boolean;
  profileVisibility: 'public' | 'students_only' | 'private';
  whoCanMessageMe: 'everyone' | 'mentors_only' | 'nobody';
  whoCanAddMe: 'everyone' | 'nobody';
  language: string;
}

export interface PaymentReceipt {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  fileDataUrl: string; // Base64 or URL
  amount: number;
  currency: string;
  status: PaymentStatus;
  submittedAt: string;
  reviewedAt?: string;
  rejectionReason?: string;
  adminNotes?: string;
}

export interface Lesson {
  id: string;
  moduleId: string;
  title: string;
  duration: string;
  videoUrl: string;
  description: string;
  pdfResources?: { name: string; url: string; size: string }[];
  isFreePreview?: boolean;
  order: number;
}

export interface CourseModule {
  id: string;
  title: string;
  description: string;
  order: number;
  lessons: Lesson[];
}

export interface CourseResource {
  id: string;
  title: string;
  type: 'pdf' | 'video';
  url: string;
  moduleId: string;
  moduleTitle?: string;
  fileSize?: string;
  requiresVip: boolean;
  uploadedAt: string;
  description?: string;
  locked?: boolean;
}

export interface Course {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  category: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Institutional Masterclass';
  durationHours: number;
  modulesCount: number;
  lessonsCount: number;
  modules: CourseModule[];
  bannerUrl: string;
}

export interface Assignment {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  submitted: boolean;
  submittedAt?: string;
  feedback?: string;
  grade?: string;
}

export interface LiveClass {
  id: string;
  title: string;
  topic: string;
  instructor: string;
  startTime: string; // ISO string
  durationMinutes: number;
  zoomUrl: string;
  status: 'upcoming' | 'live' | 'completed';
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  category: 'Market Update' | 'VIP Alert' | 'System' | 'Live Class';
  createdAt: string;
  author: string;
  isImportant?: boolean;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'payment' | 'announcement' | 'class' | 'assignment' | 'general';
  read: boolean;
  createdAt: string;
  actionUrl?: string;
}

export interface SupportTicket {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  subject: string;
  message: string;
  status: 'open' | 'in_progress' | 'resolved';
  createdAt: string;
  replies?: { author: string; message: string; createdAt: string }[];
}

export interface TradingResult {
  id: string;
  studentName: string;
  fundedAmount: string;
  propFirm: string;
  pnlPercentage: string;
  screenshotUrl: string;
  testimonial: string;
  verified: boolean;
}

export interface BankDetails {
  bankName: string;
  accountName: string;
  accountNumber: string;
  swiftCode: string;
  currency: string;
  feeAmount: number;
  instructions: string;
  deadlineHours: number;
}

// Future Community Module Schemas (Architected for zero refactoring later)
export interface CommunityPost {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  content: string;
  chartImageUrl?: string;
  likesCount: number;
  commentsCount: number;
  createdAt: string;
  likedByMe?: boolean;
}

export interface CommunityMessage {
  id: string;
  senderId: string;
  recipientId: string;
  content: string;
  timestamp: string;
  read: boolean;
}
