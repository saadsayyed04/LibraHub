"use client";

import { useState, useEffect, useCallback } from "react";
import { StatCard } from "@/components/ui/StatCard";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  BookOpen,
  Users,
  ArrowLeftRight,
  IndianRupee,
  Plus,
  UserPlus,
  ArrowRight,
  Clock,
  TrendingUp,
  BookCheck,
  AlertCircle,
} from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { fetchBooks, fetchMembers, fetchLoans, fetchFines } from "@/lib/firestore";
import { toJSDate } from "@/lib/utils";
import { Book, Loan, Fine } from "@/types";
import { BorrowingTrendsChart } from "./components/BorrowingTrendsChart";
import { TopBooksChart } from "./components/TopBooksChart";
import { GenreDistributionChart } from "./components/GenreDistributionChart";
import { RecentActivity } from "./components/RecentActivity";

interface DashboardStats {
  totalBooks: number;
  booksBorrowed: number;
  totalMembers: number;
  pendingFines: number;
  overdueCount: number;
  lowStockCount: number;
  returnsToday: number;
}

export default function LibrarianDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [books, setBooks] = useState<Book[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [fines, setFines] = useState<Fine[]>([]);
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [booksData, membersData, loansData, finesData] = await Promise.all([
        fetchBooks(),
        fetchMembers(),
        fetchLoans(),
        fetchFines(),
      ]);

      const now = new Date();
      const todayStr = now.toISOString().split("T")[0];
      const activeLoans = loansData.filter((l) => l.status === "active");
      const overdueLoans = activeLoans.filter((l) => toJSDate(l.dueDate) < now);
      const pendingFineTotal = finesData
        .filter((f) => f.status === "pending")
        .reduce((s, f) => s + f.amount, 0);
      const lowStockBooks = booksData.filter(
        (b) => b.availableCopies <= 1 && b.totalCopies > 1
      );
      const returnsToday = loansData.filter(
        (l) =>
          l.status === "returned" &&
          l.returnDate &&
          toJSDate(l.returnDate).toISOString().split("T")[0] === todayStr
      ).length;

      setBooks(booksData);
      setLoans(loansData);
      setFines(finesData);
      setStats({
        totalBooks: booksData.reduce((s, b) => s + b.totalCopies, 0),
        booksBorrowed: activeLoans.length,
        totalMembers: membersData.length,
        pendingFines: pendingFineTotal,
        overdueCount: overdueLoans.length,
        lowStockCount: lowStockBooks.length,
        returnsToday,
      });
    } catch (err) {
      console.error("Dashboard load failed:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return (
      <div className="space-y-8 animate-fade-in">
        <Skeleton className="h-8 w-72" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* ---- Welcome header ---- */}
      <div>
        <h1 className="text-2xl font-bold text-surface-900">
          Welcome back, {user?.name || "Librarian"} 👋
        </h1>
        <p className="mt-1 text-sm text-surface-500">
          Here&apos;s what&apos;s happening in your library today.
        </p>
      </div>

      {/* ---- Stat Cards ---- */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 stagger-children">
        <StatCard
          title="Total Books"
          value={(stats?.totalBooks ?? 0).toLocaleString()}
          subtitle="In catalog"
          icon={BookOpen}
          color="blue"
        />
        <StatCard
          title="Books Borrowed"
          value={(stats?.booksBorrowed ?? 0).toLocaleString()}
          subtitle="Currently checked out"
          icon={ArrowLeftRight}
          color="amber"
        />
        <StatCard
          title="Total Members"
          value={(stats?.totalMembers ?? 0).toLocaleString()}
          subtitle="Registered students"
          icon={Users}
          color="emerald"
        />
        <StatCard
          title="Pending Fines"
          value={`₹${(stats?.pendingFines ?? 0).toLocaleString()}`}
          subtitle="Uncollected"
          icon={IndianRupee}
          color="red"
        />
      </div>

      {/* ---- Quick Actions ---- */}
      <div className="flex flex-wrap gap-3">
        <Link href="/librarian/books">
          <Button icon={<Plus size={16} />} size="md">
            Add Book
          </Button>
        </Link>
        <Link href="/librarian/members">
          <Button icon={<UserPlus size={16} />} size="md" variant="secondary">
            Add Member
          </Button>
        </Link>
        <Link href="/librarian/checkout">
          <Button icon={<ArrowLeftRight size={16} />} size="md" variant="secondary">
            Checkout Book
          </Button>
        </Link>
        <Link href="/librarian/fines">
          <Button icon={<IndianRupee size={16} />} size="md" variant="ghost">
            View Fines
          </Button>
        </Link>
      </div>

      {/* ---- Charts Row ---- */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Borrowing Trends — 2 cols */}
        <div className="xl:col-span-2 rounded-2xl border border-surface-200 bg-white p-5 shadow-card">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-surface-900">
                Borrowing Trends
              </h3>
              <p className="text-xs text-surface-400">Last 30 days</p>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-medium">
              <TrendingUp size={14} />
              {stats?.booksBorrowed ?? 0} active
            </div>
          </div>
          <BorrowingTrendsChart loans={loans} />
        </div>

        {/* Genre Distribution — 1 col */}
        <div className="rounded-2xl border border-surface-200 bg-white p-5 shadow-card">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-surface-900">
              Genre Distribution
            </h3>
            <p className="text-xs text-surface-400">Books by category</p>
          </div>
          <GenreDistributionChart books={books} />
        </div>
      </div>

      {/* ---- Second Row: Top Books + Recent Activity ---- */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Top Books */}
        <div className="rounded-2xl border border-surface-200 bg-white p-5 shadow-card">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-surface-900">
                Most Borrowed Books
              </h3>
              <p className="text-xs text-surface-400">By borrow count</p>
            </div>
            <Link
              href="/librarian/reports"
              className="text-xs font-medium text-primary-600 hover:text-primary-700 flex items-center gap-1"
            >
              View All <ArrowRight size={12} />
            </Link>
          </div>
          <TopBooksChart books={books} />
        </div>

        {/* Recent Activity */}
        <div className="rounded-2xl border border-surface-200 bg-white p-5 shadow-card">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-surface-900">
                Recent Activity
              </h3>
              <p className="text-xs text-surface-400">Latest actions</p>
            </div>
            <Link
              href="/librarian/activity-logs"
              className="text-xs font-medium text-primary-600 hover:text-primary-700 flex items-center gap-1"
            >
              View All <ArrowRight size={12} />
            </Link>
          </div>
          <RecentActivity />
        </div>
      </div>

      {/* ---- Alerts / Notices (live data) ---- */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {(stats?.overdueCount ?? 0) > 0 && (
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <AlertCircle size={18} className="mt-0.5 shrink-0 text-amber-500" />
            <div>
              <p className="text-sm font-medium text-amber-800">
                {stats!.overdueCount} {stats!.overdueCount === 1 ? "Book" : "Books"} Overdue
              </p>
              <p className="text-xs text-amber-600 mt-0.5">
                Some members have overdue books. Consider sending reminders.
              </p>
            </div>
          </div>
        )}
        {(stats?.lowStockCount ?? 0) > 0 && (
          <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4">
            <BookCheck size={18} className="mt-0.5 shrink-0 text-blue-500" />
            <div>
              <p className="text-sm font-medium text-blue-800">
                {stats!.lowStockCount} Low Stock {stats!.lowStockCount === 1 ? "Book" : "Books"}
              </p>
              <p className="text-xs text-blue-600 mt-0.5">
                Some popular books have only 1 copy left available.
              </p>
            </div>
          </div>
        )}
        {(stats?.returnsToday ?? 0) > 0 && (
          <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <Clock size={18} className="mt-0.5 shrink-0 text-emerald-500" />
            <div>
              <p className="text-sm font-medium text-emerald-800">
                {stats!.returnsToday} {stats!.returnsToday === 1 ? "Return" : "Returns"} Today
              </p>
              <p className="text-xs text-emerald-600 mt-0.5">
                Books returned today.
              </p>
            </div>
          </div>
        )}
        {(stats?.overdueCount ?? 0) === 0 &&
          (stats?.lowStockCount ?? 0) === 0 &&
          (stats?.returnsToday ?? 0) === 0 && (
            <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 col-span-full">
              <BookCheck size={18} className="mt-0.5 shrink-0 text-emerald-500" />
              <div>
                <p className="text-sm font-medium text-emerald-800">All Clear!</p>
                <p className="text-xs text-emerald-600 mt-0.5">
                  No overdue books, no low stock, and no returns today. Everything is in order.
                </p>
              </div>
            </div>
          )}
      </div>
    </div>
  );
}
