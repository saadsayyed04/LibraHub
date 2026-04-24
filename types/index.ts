// ============================================
// Library Management System — TypeScript Types
// ============================================

import { Timestamp } from "firebase/firestore";

// ---- Utility Types ----

export type FirestoreTimestamp = Timestamp | Date | string;

// ---- User / Auth ----

export interface User {
  uid: string;
  name: string;
  email: string;
  role: "librarian";
  status: "active" | "inactive" | "suspended";
  createdAt: FirestoreTimestamp;
  updatedAt: FirestoreTimestamp;
  lastLogin: FirestoreTimestamp;
}

export interface Member {
  uid: string;
  name: string;
  email: string;
  phone: string;
  enrollmentNumber: string;
  membershipDate: FirestoreTimestamp;
  status: "active" | "inactive" | "suspended";
  createdAt: FirestoreTimestamp;
  updatedAt: FirestoreTimestamp;
  lastLogin: FirestoreTimestamp;
}

export interface AuthUser {
  uid: string;
  name: string;
  email: string;
  role: "librarian" | "member";
  enrollmentNumber?: string;
}

// ---- Books ----

export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  genre: string;
  publisher: string;
  edition: string;
  totalCopies: number;
  availableCopies: number;
  coverImageUrl: string;
  createdAt: FirestoreTimestamp;
  updatedAt: FirestoreTimestamp;
  lastBorrowedDate?: FirestoreTimestamp;
  borrowCount: number;
}

// ---- Loans ----

export type LoanStatus = "active" | "returned" | "overdue";

export interface Loan {
  id: string;
  memberId: string;
  memberName: string;
  bookId: string;
  bookTitle: string;
  bookAuthor: string;
  checkoutDate: FirestoreTimestamp;
  dueDate: FirestoreTimestamp;
  returnDate?: FirestoreTimestamp;
  status: LoanStatus;
  renewedCount: number;
  createdAt: FirestoreTimestamp;
  updatedAt: FirestoreTimestamp;
}

// ---- Fines ----

export type FineStatus = "pending" | "paid" | "waived";

export interface Fine {
  id: string;
  loanId: string;
  memberId: string;
  memberName: string;
  bookId: string;
  bookTitle: string;
  amount: number;
  daysOverdue: number;
  status: FineStatus;
  paidDate?: FirestoreTimestamp;
  reason?: string;
  createdAt: FirestoreTimestamp;
  updatedAt: FirestoreTimestamp;
}

// ---- Payments ----

export type PaymentStatus = "success" | "failed" | "pending";
export type PaymentMethod = "credit_card" | "debit_card" | "upi" | "cash" | "other";

export interface Payment {
  id: string;
  fineId: string;
  memberId: string;
  amount: number;
  currency: string;
  paymentMethod: PaymentMethod;
  transactionId: string;
  status: PaymentStatus;
  paymentDate: FirestoreTimestamp;
  createdAt: FirestoreTimestamp;
}

// ---- Notifications ----

export type NotificationType =
  | "due_reminder"
  | "overdue"
  | "fine"
  | "return_confirmation"
  | "availability"
  | "payment_success";

export interface Notification {
  id: string;
  memberId: string;
  type: NotificationType;
  title: string;
  message: string;
  bookId?: string;
  bookTitle?: string;
  read: boolean;
  readAt?: FirestoreTimestamp;
  createdAt: FirestoreTimestamp;
}

// ---- Settings ----

export interface LibrarySettings {
  finePerDay: number;
  maxBooksPerMember: number;
  borrowDurationDays: number;
  maxRenewals: number;
  autoRenewalEnabled: boolean;
  notificationsEnabled: boolean;
  updatedAt: FirestoreTimestamp;
  updatedBy: string;
}

export interface LibraryConfig {
  name: string;
  location: string;
  email: string;
  phone: string;
  createdAt: FirestoreTimestamp;
  updatedAt: FirestoreTimestamp;
}

// ---- Activity Logs ----

export type AuditAction =
  | "create"
  | "update"
  | "delete"
  | "checkout"
  | "return"
  | "fine_waive"
  | "fine_paid"
  | "renew";

export type ResourceType = "book" | "member" | "loan" | "fine" | "settings";

export interface ActivityLog {
  id: string;
  librarianId: string;
  librarianName: string;
  action: AuditAction;
  resourceType: ResourceType;
  resourceId: string;
  details: Record<string, unknown>;
  timestamp: FirestoreTimestamp;
  ipAddress?: string;
}

// ---- Analytics ----

export interface MonthlyAnalytics {
  id: string;
  totalBorrowed: number;
  totalReturned: number;
  totalOverdue: number;
  totalFinesGenerated: number;
  totalFinesCollected: number;
  totalMembers: number;
  activeMembers: number;
  newMembersThisMonth: number;
  topBorrowedBooks: Array<{ bookId: string; title: string; count: number }>;
  topFineMembers: Array<{ memberId: string; name: string; amount: number }>;
  generatedAt: FirestoreTimestamp;
}

// ---- API Response Types ----

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ---- Form Types ----

export interface AddBookForm {
  title: string;
  author: string;
  isbn: string;
  genre: string;
  publisher: string;
  edition: string;
  totalCopies: number;
  coverImage?: File;
}

export interface AddMemberForm {
  name: string;
  email: string;
  phone: string;
  enrollmentNumber: string;
  password: string;
  membershipDate: string;
}

export interface CheckoutForm {
  memberId: string;
  bookId: string;
  dueDate: string;
}

export interface LoginForm {
  email: string;
  password: string;
}

export interface RegisterForm {
  name: string;
  email: string;
  phone: string;
  enrollmentNumber: string;
  password: string;
  confirmPassword: string;
}
