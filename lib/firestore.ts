import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { COLLECTIONS } from "@/lib/constants";
import { Book, AddBookForm, Member, AddMemberForm, Fine, ActivityLog, Loan } from "@/types";

// ---- Helper: Convert Firestore timestamp to string ----
function tsToString(ts: unknown): string {
  if (!ts) return "";
  if (ts instanceof Timestamp) return ts.toDate().toISOString();
  if (ts instanceof Date) return ts.toISOString();
  return String(ts);
}

// ---- In-memory cache (30s TTL) ----
const cache: Record<string, { data: unknown; expires: number }> = {};
const CACHE_TTL = 30_000; // 30 seconds

function getCached<T>(key: string): T | null {
  const entry = cache[key];
  if (entry && Date.now() < entry.expires) return entry.data as T;
  return null;
}

function setCache<T>(key: string, data: T): T {
  cache[key] = { data, expires: Date.now() + CACHE_TTL };
  return data;
}

export function invalidateCache(key?: string) {
  if (key) { delete cache[key]; }
  else { Object.keys(cache).forEach((k) => delete cache[k]); }
}

// ============================================
// BOOKS
// ============================================

export async function fetchBooks(): Promise<Book[]> {
  if (!isFirebaseConfigured) return [];
  const cached = getCached<Book[]>("books");
  if (cached) return cached;
  const q = query(collection(db, COLLECTIONS.BOOKS), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return setCache("books", snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      title: data.title || "",
      author: data.author || "",
      isbn: data.isbn || "",
      genre: data.genre || "",
      publisher: data.publisher || "",
      edition: data.edition || "",
      totalCopies: data.totalCopies || 0,
      availableCopies: data.availableCopies ?? data.totalCopies ?? 0,
      coverImageUrl: data.coverImageUrl || "",
      createdAt: tsToString(data.createdAt),
      updatedAt: tsToString(data.updatedAt),
      borrowCount: data.borrowCount || 0,
    };
  }));
}

export async function addBook(form: AddBookForm): Promise<string> {
  const ref = await addDoc(collection(db, COLLECTIONS.BOOKS), {
    title: form.title,
    author: form.author,
    isbn: form.isbn,
    genre: form.genre,
    publisher: form.publisher,
    edition: form.edition,
    totalCopies: form.totalCopies,
    availableCopies: form.totalCopies,
    coverImageUrl: "",
    borrowCount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  invalidateCache("books");
  return ref.id;
}

export async function updateBook(id: string, form: Partial<AddBookForm> & { availableCopies?: number }): Promise<void> {
  await updateDoc(doc(db, COLLECTIONS.BOOKS, id), {
    ...form,
    updatedAt: serverTimestamp(),
  });
  invalidateCache("books");
}

export async function deleteBook(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTIONS.BOOKS, id));
  invalidateCache("books");
}

// ============================================
// MEMBERS
// ============================================

export async function fetchMembers(): Promise<Member[]> {
  if (!isFirebaseConfigured) return [];
  const cached = getCached<Member[]>("members");
  if (cached) return cached;
  const q = query(collection(db, COLLECTIONS.MEMBERS), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return setCache("members", snap.docs.map((d) => {
    const data = d.data();
    return {
      uid: d.id,
      name: data.name || "",
      email: data.email || "",
      phone: data.phone || "",
      enrollmentNumber: data.enrollmentNumber || "",
      membershipDate: tsToString(data.membershipDate || data.createdAt),
      status: data.status || "active",
      createdAt: tsToString(data.createdAt),
      updatedAt: tsToString(data.updatedAt),
      lastLogin: tsToString(data.lastLogin),
    };
  }));
}

export async function updateMember(uid: string, data: Partial<Member>): Promise<void> {
  await updateDoc(doc(db, COLLECTIONS.MEMBERS, uid), {
    ...data,
    updatedAt: serverTimestamp(),
  });
  invalidateCache("members");
}

export async function deleteMember(uid: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTIONS.MEMBERS, uid));
  invalidateCache("members");
}

// ============================================
// FINES
// ============================================

export async function fetchFines(): Promise<Fine[]> {
  if (!isFirebaseConfigured) return [];
  const cached = getCached<Fine[]>("fines");
  if (cached) return cached;
  const q = query(collection(db, COLLECTIONS.FINES), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return setCache("fines", snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      loanId: data.loanId || "",
      memberId: data.memberId || "",
      memberName: data.memberName || "",
      bookId: data.bookId || "",
      bookTitle: data.bookTitle || "",
      amount: data.amount || 0,
      daysOverdue: data.daysOverdue || 0,
      status: data.status || "pending",
      paidDate: tsToString(data.paidDate),
      reason: data.reason || "",
      createdAt: tsToString(data.createdAt),
      updatedAt: tsToString(data.updatedAt),
    };
  }));
}

export async function updateFine(id: string, data: Partial<Fine>): Promise<void> {
  await updateDoc(doc(db, COLLECTIONS.FINES, id), {
    ...data,
    updatedAt: serverTimestamp(),
  });
  invalidateCache("fines");
}

// ============================================
// ACTIVITY LOGS
// ============================================

export async function fetchActivityLogs(): Promise<ActivityLog[]> {
  if (!isFirebaseConfigured) return [];
  const cached = getCached<ActivityLog[]>("logs");
  if (cached) return cached;
  const q = query(collection(db, COLLECTIONS.ACTIVITY_LOGS), orderBy("timestamp", "desc"));
  const snap = await getDocs(q);
  return setCache("logs", snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      librarianId: data.librarianId || "",
      librarianName: data.librarianName || "",
      action: data.action || "create",
      resourceType: data.resourceType || "book",
      resourceId: data.resourceId || "",
      details: data.details || {},
      timestamp: tsToString(data.timestamp),
    };
  }));
}

export async function addActivityLog(log: Omit<ActivityLog, "id" | "timestamp">): Promise<void> {
  await addDoc(collection(db, COLLECTIONS.ACTIVITY_LOGS), {
    ...log,
    timestamp: serverTimestamp(),
  });
  invalidateCache("logs");
}

// ============================================
// LOANS
// ============================================

export async function fetchLoans(): Promise<Loan[]> {
  if (!isFirebaseConfigured) return [];
  const cached = getCached<Loan[]>("loans");
  if (cached) return cached;
  const snap = await getDocs(collection(db, COLLECTIONS.LOANS));
  return setCache("loans", snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      memberId: data.memberId || "",
      memberName: data.memberName || "",
      bookId: data.bookId || "",
      bookTitle: data.bookTitle || "",
      bookAuthor: data.bookAuthor || "",
      checkoutDate: tsToString(data.checkoutDate),
      dueDate: tsToString(data.dueDate),
      returnDate: tsToString(data.returnDate),
      status: data.status || "active",
      renewedCount: data.renewedCount || 0,
      createdAt: tsToString(data.createdAt),
      updatedAt: tsToString(data.updatedAt),
    };
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
}

export async function createCheckout(
  book: Book,
  member: Member,
  dueDate: string,
  librarianName: string
): Promise<string> {
  // Create loan document
  const ref = await addDoc(collection(db, COLLECTIONS.LOANS), {
    memberId: member.uid,
    memberName: member.name,
    bookId: book.id,
    bookTitle: book.title,
    bookAuthor: book.author,
    checkoutDate: serverTimestamp(),
    dueDate: new Date(dueDate),
    status: "active",
    renewedCount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  // Decrease available copies
  await updateDoc(doc(db, COLLECTIONS.BOOKS, book.id), {
    availableCopies: (book.availableCopies || 1) - 1,
    borrowCount: (book.borrowCount || 0) + 1,
    lastBorrowedDate: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  // Log activity
  await addActivityLog({
    librarianId: "",
    librarianName,
    action: "checkout",
    resourceType: "loan",
    resourceId: ref.id,
    details: { bookTitle: book.title, memberName: member.name, dueDate },
  });

  invalidateCache("loans");
  invalidateCache("books");
  return ref.id;
}

export async function processReturn(
  loanId: string,
  bookId: string,
  finePerDay: number,
  librarianName: string
): Promise<{ fineAmount: number; daysOverdue: number }> {
  const loanSnap = await getDoc(doc(db, COLLECTIONS.LOANS, loanId));
  if (!loanSnap.exists()) throw new Error("Loan not found");
  const loanData = loanSnap.data();

  const dueDate = loanData.dueDate?.toDate?.() || new Date(loanData.dueDate);
  const now = new Date();
  const daysOverdue = Math.max(0, Math.floor((now.getTime() - dueDate.getTime()) / 86400000));
  const fineAmount = daysOverdue * finePerDay;

  // Mark loan as returned
  await updateDoc(doc(db, COLLECTIONS.LOANS, loanId), {
    status: "returned",
    returnDate: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  // Increase available copies
  const bookSnap = await getDoc(doc(db, COLLECTIONS.BOOKS, bookId));
  if (bookSnap.exists()) {
    await updateDoc(doc(db, COLLECTIONS.BOOKS, bookId), {
      availableCopies: (bookSnap.data().availableCopies || 0) + 1,
      updatedAt: serverTimestamp(),
    });
  }

  // Generate fine if overdue
  if (fineAmount > 0) {
    await addDoc(collection(db, COLLECTIONS.FINES), {
      loanId,
      memberId: loanData.memberId,
      memberName: loanData.memberName,
      bookId,
      bookTitle: loanData.bookTitle,
      amount: fineAmount,
      daysOverdue,
      status: "pending",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  // Log activity
  await addActivityLog({
    librarianId: "",
    librarianName,
    action: "return",
    resourceType: "loan",
    resourceId: loanId,
    details: { bookTitle: loanData.bookTitle, memberName: loanData.memberName, fineAmount, daysOverdue },
  });

  invalidateCache("loans");
  invalidateCache("books");
  invalidateCache("fines");
  return { fineAmount, daysOverdue };
}

// ============================================
// SEARCH HELPERS (for checkout page)
// ============================================

export async function searchBooks(keyword: string): Promise<Book[]> {
  const all = await fetchBooks();
  const q = keyword.toLowerCase();
  return all.filter((b) =>
    b.title.toLowerCase().includes(q) ||
    b.author.toLowerCase().includes(q) ||
    b.isbn.toLowerCase().includes(q)
  );
}

export async function searchMembers(keyword: string): Promise<Member[]> {
  const all = await fetchMembers();
  const q = keyword.toLowerCase();
  return all.filter((m) =>
    m.name.toLowerCase().includes(q) ||
    m.email.toLowerCase().includes(q) ||
    m.enrollmentNumber.toLowerCase().includes(q)
  );
}

// ============================================
// SETTINGS
// ============================================

export async function fetchSettings(): Promise<Record<string, unknown> | null> {
  if (!isFirebaseConfigured) return null;
  const snap = await getDoc(doc(db, COLLECTIONS.SETTINGS, "config"));
  return snap.exists() ? snap.data() : null;
}

export async function saveSettings(data: Record<string, unknown>): Promise<void> {
  const { setDoc } = await import("firebase/firestore");
  await setDoc(doc(db, COLLECTIONS.SETTINGS, "config"), {
    ...data,
    updatedAt: serverTimestamp(),
  }, { merge: true });
}

// ============================================
// CSV EXPORT
// ============================================

export function exportToCSV<T extends Record<string, unknown>>(data: T[], filename: string): void {
  if (data.length === 0) return;
  const headers = Object.keys(data[0]);
  const csvRows = [
    headers.join(","),
    ...data.map((row) =>
      headers.map((h) => {
        const val = String(row[h] ?? "").replace(/"/g, '""');
        return `"${val}"`;
      }).join(",")
    ),
  ];
  const blob = new Blob([csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${filename}_${new Date().toISOString().split("T")[0]}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

