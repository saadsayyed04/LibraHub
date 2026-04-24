// ============================================
// Firestore Constants — Collection names & defaults
// ============================================

export const COLLECTIONS = {
  USERS: "users",
  MEMBERS: "members",
  BOOKS: "books",
  LOANS: "loans",
  FINES: "fines",
  NOTIFICATIONS: "notifications",
  SETTINGS: "settings",
  ACTIVITY_LOGS: "activityLogs",
  ANALYTICS: "analytics",
  PAYMENTS: "payments",
  LIBRARY: "library",
} as const;

export const DEFAULT_SETTINGS = {
  finePerDay: 5,
  maxBooksPerMember: 5,
  borrowDurationDays: 14,
  maxRenewals: 2,
  autoRenewalEnabled: false,
  notificationsEnabled: true,
} as const;

export const BOOK_GENRES = [
  "Fiction",
  "Non-Fiction",
  "Science",
  "Technology",
  "History",
  "Mathematics",
  "Literature",
  "Philosophy",
  "Art",
  "Music",
  "Biography",
  "Self-Help",
  "Business",
  "Education",
  "Medicine",
  "Law",
  "Engineering",
  "Computer Science",
  "Other",
] as const;

export const ITEMS_PER_PAGE = 25;

export const STUDENT_ITEMS_PER_PAGE = 20;
