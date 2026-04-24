"use client";

import { useState, useEffect, useCallback } from "react";
import { BarChart3, Download, TrendingUp, Users, BookOpen, IndianRupee } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { StatCard } from "@/components/ui/StatCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { fetchBooks, fetchMembers, fetchFines, fetchLoans, exportToCSV } from "@/lib/firestore";
import { toJSDate } from "@/lib/utils";
import toast from "react-hot-toast";

export default function ReportsPage() {
  const [stats, setStats] = useState({ totalCheckouts: 0, activeMembers: 0, overdueBooks: 0, revenue: 0 });
  const [loading, setLoading] = useState(true);
  const [reportData, setReportData] = useState<Record<string, unknown>[]>([]);

  const loadStats = useCallback(async () => {
    setLoading(true);
    try {
      const [books, members, fines, loans] = await Promise.all([fetchBooks(), fetchMembers(), fetchFines(), fetchLoans()]);
      const activeLoans = loans.filter((l) => l.status === "active");
      const overdueLoans = activeLoans.filter((l) => toJSDate(l.dueDate) < new Date());
      const totalPaid = fines.filter((f) => f.status === "paid").reduce((s, f) => s + f.amount, 0);
      const totalPending = fines.filter((f) => f.status === "pending").reduce((s, f) => s + f.amount, 0);

      setStats({
        totalCheckouts: loans.length,
        activeMembers: members.filter((m) => m.status === "active").length,
        overdueBooks: overdueLoans.length,
        revenue: totalPaid,
      });

      // Prepare full report data
      setReportData(loans.map((l) => ({
        "Loan ID": l.id,
        "Book Title": l.bookTitle,
        "Book Author": l.bookAuthor,
        "Member": l.memberName,
        "Checkout Date": toJSDate(l.checkoutDate).toLocaleDateString(),
        "Due Date": toJSDate(l.dueDate).toLocaleDateString(),
        "Return Date": l.returnDate ? toJSDate(l.returnDate).toLocaleDateString() : "—",
        "Status": l.status,
      })));
    } catch (err) { console.error(err); toast.error("Failed to load report data."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { loadStats(); }, [loadStats]);

  const handleDownload = () => {
    if (reportData.length === 0) { toast.error("No data to export."); return; }
    exportToCSV(reportData, "library_report");
    toast.success("Report downloaded as CSV.");
  };

  if (loading) {
    return (
      <div className="space-y-8 animate-fade-in">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">{[1,2,3,4].map((i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}</div>
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div><h1 className="text-2xl font-bold text-surface-900">Reports & Analytics</h1><p className="text-sm text-surface-500">Library performance overview</p></div>
        <Button icon={<Download size={15} />} variant="secondary" size="sm" onClick={handleDownload}>Download Report</Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Checkouts" value={String(stats.totalCheckouts)} icon={BookOpen} color="blue" subtitle="All time" />
        <StatCard title="Active Members" value={String(stats.activeMembers)} icon={Users} color="emerald" subtitle="Currently active" />
        <StatCard title="Overdue Books" value={String(stats.overdueBooks)} icon={TrendingUp} color="amber" subtitle="Need attention" />
        <StatCard title="Revenue" value={`₹${stats.revenue.toLocaleString()}`} icon={IndianRupee} color="violet" subtitle="From fines" />
      </div>

      {/* Recent loans table */}
      <div className="rounded-2xl border border-surface-200 bg-white p-5 shadow-card">
        <h3 className="text-sm font-semibold text-surface-900 mb-4">Recent Transactions</h3>
        {reportData.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-surface-200 text-left">
                {Object.keys(reportData[0]).filter((k) => k !== "Loan ID").map((h) => <th key={h} className="py-2 px-3 font-medium text-surface-500 text-xs uppercase">{h}</th>)}
              </tr></thead>
              <tbody>
                {reportData.slice(0, 15).map((row, i) => (
                  <tr key={i} className="border-b border-surface-100 hover:bg-surface-50 transition-colors">
                    {Object.entries(row).filter(([k]) => k !== "Loan ID").map(([k, v]) => (
                      <td key={k} className="py-2.5 px-3 text-surface-700">
                        {k === "Status" ? (
                          <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${v === "active" ? "bg-blue-50 text-blue-700" : v === "returned" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{String(v)}</span>
                        ) : String(v)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {reportData.length > 15 && <p className="mt-3 text-xs text-surface-400 text-center">Showing 15 of {reportData.length} transactions. Download CSV for full report.</p>}
          </div>
        ) : (
          <p className="text-sm text-surface-400 text-center py-8">No transaction data yet. Checkout some books to see reports.</p>
        )}
      </div>
    </div>
  );
}
