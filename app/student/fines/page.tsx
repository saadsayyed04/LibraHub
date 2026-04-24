"use client";

import { useState, useEffect, useCallback } from "react";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { Receipt, IndianRupee, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { COLLECTIONS } from "@/lib/constants";

interface StudentFine {
  id: string;
  bookTitle: string;
  amount: number;
  daysOverdue: number;
  status: string;
  createdAt: string;
}

export default function StudentFinesPage() {
  const { user } = useAuth();
  const [fines, setFines] = useState<StudentFine[]>([]);
  const [loading, setLoading] = useState(true);

  const loadFines = useCallback(async () => {
    if (!isFirebaseConfigured || !user?.uid) { setLoading(false); return; }
    setLoading(true);
    try {
      const snap = await getDocs(query(collection(db, COLLECTIONS.FINES), where("memberId", "==", user.uid)));
      const results = snap.docs.map((d) => {
        const data = d.data();
        const createdAt = data.createdAt?.toDate?.()?.toLocaleDateString?.() || "";
        return {
          id: d.id,
          bookTitle: data.bookTitle || "",
          amount: data.amount || 0,
          daysOverdue: data.daysOverdue || 0,
          status: data.status || "pending",
          createdAt,
        };
      }).sort((a, b) => (a.status === "pending" ? -1 : 1) - (b.status === "pending" ? -1 : 1));
      setFines(results);
    } catch (err) {
      console.error("Failed to load fines:", err);
    } finally { setLoading(false); }
  }, [user?.uid]);

  useEffect(() => { loadFines(); }, [loadFines]);

  const totalPending = fines.filter((f) => f.status === "pending").reduce((s, f) => s + f.amount, 0);
  const totalPaid = fines.filter((f) => f.status === "paid").reduce((s, f) => s + f.amount, 0);

  if (loading) return <div className="space-y-6"><Skeleton className="h-8 w-48" /><div className="grid grid-cols-2 gap-4"><Skeleton className="h-20" /><Skeleton className="h-20" /></div>{[1,2].map((i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}</div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div><h1 className="text-2xl font-bold text-surface-900">My Fines</h1><p className="text-sm text-surface-500">{fines.length} fine record{fines.length !== 1 ? "s" : ""}</p></div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-danger-200 bg-danger-50 p-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-danger-100"><IndianRupee size={18} className="text-danger-600" /></div>
          <div><p className="text-xs text-danger-600 font-medium">Pending</p><p className="text-xl font-bold text-danger-700">₹{totalPending}</p></div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100"><CheckCircle2 size={18} className="text-emerald-600" /></div>
          <div><p className="text-xs text-emerald-600 font-medium">Paid</p><p className="text-xl font-bold text-emerald-700">₹{totalPaid}</p></div>
        </div>
      </div>

      {fines.length > 0 ? (
        <div className="space-y-3">
          {fines.map((fine) => (
            <div key={fine.id} className="rounded-2xl border border-surface-200 bg-white p-4 shadow-card flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${fine.status === "pending" ? "bg-danger-50 text-danger-600" : fine.status === "paid" ? "bg-emerald-50 text-emerald-600" : "bg-surface-100 text-surface-500"}`}>
                  <Receipt size={18} />
                </div>
                <div>
                  <p className="text-sm font-medium text-surface-900">{fine.bookTitle}</p>
                  <p className="text-xs text-surface-400">{fine.daysOverdue} days overdue · {fine.createdAt}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-surface-900">₹{fine.amount}</p>
                {fine.status === "pending" ? (
                  <Badge variant="danger" dot>Pending</Badge>
                ) : fine.status === "paid" ? (
                  <Badge variant="success" dot>Paid</Badge>
                ) : (
                  <Badge variant="default" dot>Waived</Badge>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState icon={Receipt} title="No fines" description="You have no fines. Keep returning books on time!" />
      )}
    </div>
  );
}
