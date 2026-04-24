"use client";

import { useState, useEffect, useCallback } from "react";
import { StatCard } from "@/components/ui/StatCard";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { BookOpen, Library, Clock, Receipt, ArrowRight } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { COLLECTIONS } from "@/lib/constants";
import Link from "next/link";

export default function StudentDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ borrowed: 0, returned: 0, dueSoon: 0, pendingFines: 0 });
  const [currentBooks, setCurrentBooks] = useState<{ id: string; title: string; author: string; dueDate: string; daysLeft: number }[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    if (!isFirebaseConfigured || !user?.uid) { setLoading(false); return; }
    setLoading(true);
    try {
      // Fetch loans for this student
      const loansSnap = await getDocs(query(collection(db, COLLECTIONS.LOANS), where("memberId", "==", user.uid)));
      const loans = loansSnap.docs.map((d) => {
        const data = d.data();
        const dueDate = data.dueDate?.toDate?.() || new Date(data.dueDate);
        return {
          id: d.id,
          title: data.bookTitle || "",
          author: data.bookAuthor || "",
          status: data.status || "active",
          dueDate: dueDate.toISOString().split("T")[0],
          daysLeft: Math.ceil((dueDate.getTime() - Date.now()) / 86400000),
        };
      });

      const active = loans.filter((l) => l.status === "active");
      const returned = loans.filter((l) => l.status === "returned");
      const dueSoon = active.filter((l) => l.daysLeft >= 0 && l.daysLeft <= 3);

      // Fetch fines for this student
      const finesSnap = await getDocs(query(collection(db, COLLECTIONS.FINES), where("memberId", "==", user.uid)));
      const pendingFines = finesSnap.docs
        .filter((d) => d.data().status === "pending")
        .reduce((sum, d) => sum + (d.data().amount || 0), 0);

      setStats({
        borrowed: active.length,
        returned: returned.length,
        dueSoon: dueSoon.length,
        pendingFines,
      });
      setCurrentBooks(active.sort((a, b) => a.daysLeft - b.daysLeft).slice(0, 5));
    } catch (err) {
      console.error("Failed to load dashboard:", err);
    } finally { setLoading(false); }
  }, [user?.uid]);

  useEffect(() => { loadData(); }, [loadData]);

  if (loading) {
    return (
      <div className="space-y-8 animate-fade-in">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">{[1,2,3,4].map((i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}</div>
        <Skeleton className="h-48 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-surface-900">Welcome, {user?.name || "Student"} 👋</h1>
        <p className="text-sm text-surface-500">Your library dashboard</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Books Borrowed" value={String(stats.borrowed)} icon={Library} color="blue" subtitle="Currently checked out" />
        <StatCard title="Books Returned" value={String(stats.returned)} icon={BookOpen} color="emerald" subtitle="All time" />
        <StatCard title="Due Soon" value={String(stats.dueSoon)} icon={Clock} color="amber" subtitle="Within 3 days" />
        <StatCard title="Pending Fines" value={stats.pendingFines > 0 ? `₹${stats.pendingFines}` : "₹0"} icon={Receipt} color="red" subtitle={stats.pendingFines > 0 ? "Pay at library desk" : "No fines"} />
      </div>

      <div className="rounded-2xl border border-surface-200 bg-white p-5 shadow-card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-surface-900">My Current Books</h3>
          <Link href="/student/my-books" className="text-xs font-medium text-primary-600 hover:text-primary-700 flex items-center gap-1">View All <ArrowRight size={12} /></Link>
        </div>
        {currentBooks.length > 0 ? (
          <div className="space-y-3">
            {currentBooks.map((book) => (
              <div key={book.id} className="flex items-center justify-between rounded-xl border border-surface-200 px-4 py-3 hover:bg-surface-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-8 items-center justify-center rounded-lg bg-primary-50 text-primary-600"><BookOpen size={16} /></div>
                  <div><p className="text-sm font-medium text-surface-900">{book.title}</p><p className="text-xs text-surface-400">{book.author}</p></div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-surface-400">Due: {book.dueDate}</p>
                  {book.daysLeft < 0 ? (
                    <Badge variant="danger" dot>{Math.abs(book.daysLeft)}d overdue</Badge>
                  ) : book.daysLeft <= 3 ? (
                    <Badge variant="warning" dot>{book.daysLeft}d left</Badge>
                  ) : (
                    <Badge variant="success" dot>{book.daysLeft}d left</Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState icon={Library} title="No books checked out" description="Browse the catalog and borrow a book!" />
        )}
      </div>
    </div>
  );
}
