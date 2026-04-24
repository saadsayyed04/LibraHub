"use client";

import { useState, useEffect, useCallback } from "react";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { BookOpen, History } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { COLLECTIONS } from "@/lib/constants";

interface LoanHistory {
  id: string;
  bookTitle: string;
  bookAuthor: string;
  checkoutDate: string;
  dueDate: string;
  returnDate: string;
  status: string;
  wasOverdue: boolean;
}

export default function StudentHistoryPage() {
  const { user } = useAuth();
  const [history, setHistory] = useState<LoanHistory[]>([]);
  const [loading, setLoading] = useState(true);

  const loadHistory = useCallback(async () => {
    if (!isFirebaseConfigured || !user?.uid) { setLoading(false); return; }
    setLoading(true);
    try {
      const snap = await getDocs(query(collection(db, COLLECTIONS.LOANS), where("memberId", "==", user.uid)));
      const results = snap.docs.map((d) => {
        const data = d.data();
        const checkoutDate = data.checkoutDate?.toDate?.() || new Date(data.checkoutDate);
        const dueDate = data.dueDate?.toDate?.() || new Date(data.dueDate);
        const returnDate = data.returnDate?.toDate?.() || (data.returnDate ? new Date(data.returnDate) : null);
        return {
          id: d.id,
          bookTitle: data.bookTitle || "",
          bookAuthor: data.bookAuthor || "",
          checkoutDate: checkoutDate.toLocaleDateString(),
          dueDate: dueDate.toLocaleDateString(),
          returnDate: returnDate ? returnDate.toLocaleDateString() : "—",
          status: data.status || "active",
          wasOverdue: returnDate ? returnDate.getTime() > dueDate.getTime() : Date.now() > dueDate.getTime(),
          sortDate: checkoutDate.getTime(),
        };
      }).sort((a, b) => (b as unknown as { sortDate: number }).sortDate - (a as unknown as { sortDate: number }).sortDate);
      setHistory(results);
    } catch (err) {
      console.error("Failed to load history:", err);
    } finally { setLoading(false); }
  }, [user?.uid]);

  useEffect(() => { loadHistory(); }, [loadHistory]);

  if (loading) return <div className="space-y-6"><Skeleton className="h-8 w-48" />{[1,2,3,4].map((i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}</div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div><h1 className="text-2xl font-bold text-surface-900">Borrowing History</h1><p className="text-sm text-surface-500">{history.length} total transaction{history.length !== 1 ? "s" : ""}</p></div>

      {history.length > 0 ? (
        <div className="space-y-3">
          {history.map((loan) => (
            <div key={loan.id} className="rounded-2xl border border-surface-200 bg-white p-4 shadow-card">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${loan.status === "active" ? "bg-blue-50 text-blue-600" : "bg-emerald-50 text-emerald-600"}`}>
                    <BookOpen size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-surface-900">{loan.bookTitle}</p>
                    <p className="text-xs text-surface-500">{loan.bookAuthor}</p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  {loan.status === "active" ? (
                    <Badge variant="info" dot>Active</Badge>
                  ) : (
                    <Badge variant="success" dot>Returned</Badge>
                  )}
                  {loan.wasOverdue && <Badge variant="danger">Late</Badge>}
                </div>
              </div>
              <div className="mt-3 flex gap-6 text-xs text-surface-400">
                <span>Borrowed: {loan.checkoutDate}</span>
                <span>Due: {loan.dueDate}</span>
                <span>Returned: {loan.returnDate}</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState icon={History} title="No history" description="Your borrowing history will appear here after you check out books." />
      )}
    </div>
  );
}
