"use client";

import { useState, useEffect, useCallback } from "react";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { BookOpen, RotateCcw } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { COLLECTIONS } from "@/lib/constants";

interface StudentLoan {
  id: string;
  bookTitle: string;
  bookAuthor: string;
  checkoutDate: string;
  dueDate: string;
  daysLeft: number;
  renewedCount: number;
  status: string;
}

export default function MyBooksPage() {
  const { user } = useAuth();
  const [loans, setLoans] = useState<StudentLoan[]>([]);
  const [loading, setLoading] = useState(true);

  const loadLoans = useCallback(async () => {
    if (!isFirebaseConfigured || !user?.uid) { setLoading(false); return; }
    setLoading(true);
    try {
      const snap = await getDocs(query(collection(db, COLLECTIONS.LOANS), where("memberId", "==", user.uid)));
      const results = snap.docs
        .map((d) => {
          const data = d.data();
          const dueDate = data.dueDate?.toDate?.() || new Date(data.dueDate);
          const checkoutDate = data.checkoutDate?.toDate?.() || new Date(data.checkoutDate);
          return {
            id: d.id,
            bookTitle: data.bookTitle || "",
            bookAuthor: data.bookAuthor || "",
            checkoutDate: checkoutDate.toLocaleDateString(),
            dueDate: dueDate.toLocaleDateString(),
            daysLeft: Math.ceil((dueDate.getTime() - Date.now()) / 86400000),
            renewedCount: data.renewedCount || 0,
            status: data.status || "active",
          };
        })
        .filter((l) => l.status === "active")
        .sort((a, b) => a.daysLeft - b.daysLeft);
      setLoans(results);
    } catch (err) {
      console.error("Failed to load books:", err);
    } finally { setLoading(false); }
  }, [user?.uid]);

  useEffect(() => { loadLoans(); }, [loadLoans]);

  if (loading) return <div className="space-y-6"><Skeleton className="h-8 w-48" />{[1,2,3].map((i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}</div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div><h1 className="text-2xl font-bold text-surface-900">My Books</h1><p className="text-sm text-surface-500">{loans.length} book{loans.length !== 1 ? "s" : ""} currently borrowed</p></div>

      {loans.length > 0 ? (
        <div className="space-y-3">
          {loans.map((loan) => (
            <div key={loan.id} className="rounded-2xl border border-surface-200 bg-white p-5 shadow-card hover:shadow-card-hover transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary-600"><BookOpen size={20} /></div>
                  <div>
                    <p className="text-sm font-semibold text-surface-900">{loan.bookTitle}</p>
                    <p className="text-xs text-surface-500">{loan.bookAuthor}</p>
                  </div>
                </div>
                {loan.daysLeft < 0 ? (
                  <Badge variant="danger" dot>{Math.abs(loan.daysLeft)}d overdue</Badge>
                ) : loan.daysLeft <= 3 ? (
                  <Badge variant="warning" dot>{loan.daysLeft}d left</Badge>
                ) : (
                  <Badge variant="success" dot>{loan.daysLeft}d left</Badge>
                )}
              </div>
              <div className="mt-3 flex items-center gap-6 text-xs text-surface-400">
                <span>Checkout: {loan.checkoutDate}</span>
                <span>Due: {loan.dueDate}</span>
                <span className="flex items-center gap-1"><RotateCcw size={12} /> {loan.renewedCount} renewal{loan.renewedCount !== 1 ? "s" : ""}</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState icon={BookOpen} title="No books borrowed" description="Visit the catalog to borrow your first book!" />
      )}
    </div>
  );
}
