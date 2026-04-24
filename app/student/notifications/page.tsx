"use client";

import { useState, useEffect, useCallback } from "react";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { Bell, BookOpen, Clock, Receipt, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { collection, query, where, getDocs, updateDoc, doc, writeBatch } from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { COLLECTIONS } from "@/lib/constants";
import toast from "react-hot-toast";

interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

const typeIcons: Record<string, typeof Bell> = { due_reminder: Clock, overdue: Bell, return_confirmation: CheckCircle2, availability: BookOpen, payment_success: Receipt, fine: Receipt };
const typeColors: Record<string, string> = { due_reminder: "text-amber-600 bg-amber-50", overdue: "text-danger-600 bg-danger-50", return_confirmation: "text-emerald-600 bg-emerald-50", availability: "text-primary-600 bg-primary-50", payment_success: "text-emerald-600 bg-emerald-50", fine: "text-danger-600 bg-danger-50" };

function timeAgo(date: string): string {
  if (!date) return "";
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr${hrs > 1 ? "s" : ""} ago`;
  const days = Math.floor(hrs / 24);
  return `${days} day${days > 1 ? "s" : ""} ago`;
}

export default function NotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = useCallback(async () => {
    if (!isFirebaseConfigured || !user?.uid) { setLoading(false); return; }
    setLoading(true);
    try {
      // Only filter by memberId — sort client-side to avoid composite index
      const q = query(collection(db, COLLECTIONS.NOTIFICATIONS), where("memberId", "==", user.uid));
      const snap = await getDocs(q);
      const results = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          type: data.type || "due_reminder",
          title: data.title || "",
          message: data.message || "",
          read: data.read || false,
          createdAt: data.createdAt?.toDate?.()?.toISOString?.() || String(data.createdAt || ""),
        };
      });
      // Sort newest first client-side
      results.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setNotifications(results);
    } catch (err) {
      console.error("Failed to load notifications:", err);
    } finally { setLoading(false); }
  }, [user?.uid]);

  useEffect(() => { loadNotifications(); }, [loadNotifications]);

  const unread = notifications.filter((n) => !n.read).length;

  const markAllRead = async () => {
    const unreadNotifs = notifications.filter((n) => !n.read);
    if (unreadNotifs.length === 0) return;
    try {
      const batch = writeBatch(db);
      unreadNotifs.forEach((n) => {
        batch.update(doc(db, COLLECTIONS.NOTIFICATIONS, n.id), { read: true, readAt: new Date() });
      });
      await batch.commit();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      toast.success("All notifications marked as read.");
    } catch (err) {
      console.error("Failed to mark as read:", err);
      toast.error("Failed to update notifications.");
    }
  };

  const markOneRead = async (id: string) => {
    try {
      await updateDoc(doc(db, COLLECTIONS.NOTIFICATIONS, id), { read: true, readAt: new Date() });
      setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, read: true } : n));
    } catch { /* silent */ }
  };

  if (loading) return <div className="space-y-6"><Skeleton className="h-8 w-48" />{[1,2,3].map((i) => <Skeleton key={i} className="h-20" />)}</div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-surface-900">Notifications</h1><p className="text-sm text-surface-500">{unread} unread</p></div>
        {unread > 0 && <button onClick={markAllRead} className="text-xs font-medium text-primary-600 hover:text-primary-700 transition-colors">Mark all read</button>}
      </div>
      {notifications.length > 0 ? (
        <div className="space-y-2">
          {notifications.map((n) => {
            const Icon = typeIcons[n.type] || Bell;
            return (
              <div key={n.id} onClick={() => !n.read && markOneRead(n.id)} className={`flex items-start gap-3 rounded-xl border px-4 py-3.5 transition-colors cursor-pointer ${n.read ? "border-surface-200 bg-white" : "border-primary-200 bg-primary-50/30"}`}>
                <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${typeColors[n.type] || "text-surface-600 bg-surface-100"}`}><Icon size={16} /></div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2"><p className="text-sm font-semibold text-surface-900">{n.title}</p>{!n.read && <div className="h-2 w-2 rounded-full bg-primary-500" />}</div>
                  <p className="text-sm text-surface-600 mt-0.5">{n.message}</p>
                  <p className="text-xs text-surface-400 mt-1">{timeAgo(n.createdAt)}</p>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState icon={Bell} title="No notifications" description="You're all caught up!" />
      )}
    </div>
  );
}
