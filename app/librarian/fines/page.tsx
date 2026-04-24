"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { DataTable, Column } from "@/components/ui/DataTable";
import { Badge } from "@/components/ui/Badge";
import { SearchInput } from "@/components/ui/SearchInput";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/Feedback";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { Receipt, CheckCircle2, Download, IndianRupee } from "lucide-react";
import { ITEMS_PER_PAGE } from "@/lib/constants";
import { Fine } from "@/types";
import { fetchFines, updateFine, exportToCSV } from "@/lib/firestore";
import toast from "react-hot-toast";

export default function FinesPage() {
  const [fines, setFines] = useState<Fine[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [waiveDialog, setWaiveDialog] = useState<Fine | null>(null);
  const [markPaidDialog, setMarkPaidDialog] = useState<Fine | null>(null);

  const loadFines = useCallback(async () => {
    setLoading(true);
    try { setFines(await fetchFines()); } catch { toast.error("Failed to load fines."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { loadFines(); }, [loadFines]);

  const filtered = useMemo(() => {
    let r = [...fines];
    if (search) { const q = search.toLowerCase(); r = r.filter((f) => f.memberName.toLowerCase().includes(q) || f.bookTitle.toLowerCase().includes(q) || f.id.toLowerCase().includes(q)); }
    if (statusFilter) r = r.filter((f) => f.status === statusFilter);
    return r;
  }, [fines, search, statusFilter]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paged = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);
  const totalPending = fines.filter((f) => f.status === "pending").reduce((s, f) => s + f.amount, 0);
  const totalCollected = fines.filter((f) => f.status === "paid").reduce((s, f) => s + f.amount, 0);

  const handleWaive = async () => {
    if (!waiveDialog) return;
    try {
      await updateFine(waiveDialog.id, { status: "waived" });
      toast.success(`Fine ${waiveDialog.id} waived.`);
      setWaiveDialog(null); await loadFines();
    } catch { toast.error("Failed to waive fine."); }
  };

  const handleMarkPaid = async () => {
    if (!markPaidDialog) return;
    try {
      await updateFine(markPaidDialog.id, { status: "paid", paidDate: new Date().toISOString() });
      toast.success(`Fine ${markPaidDialog.id} marked as paid.`);
      setMarkPaidDialog(null); await loadFines();
    } catch { toast.error("Failed to update fine."); }
  };

  const handleExport = () => {
    if (filtered.length === 0) { toast.error("No data to export."); return; }
    exportToCSV(filtered.map((f) => ({ "Fine ID": f.id, Member: f.memberName, Book: f.bookTitle, "Days Overdue": f.daysOverdue, Amount: f.amount, Status: f.status })), "fines");
    toast.success("Fines exported.");
  };

  const columns: Column<Fine>[] = [
    { key: "id", header: "Fine ID", render: (f) => <span className="text-sm font-mono text-surface-600">{f.id.slice(0, 8)}…</span> },
    { key: "member", header: "Member", sortable: true, render: (f) => <p className="text-sm font-medium text-surface-900">{f.memberName}</p> },
    { key: "book", header: "Book", render: (f) => <p className="text-sm text-surface-600 truncate max-w-[160px]">{f.bookTitle}</p> },
    { key: "daysOverdue", header: "Days", sortable: true, render: (f) => <span className="text-sm text-surface-600">{f.daysOverdue}</span> },
    { key: "amount", header: "Amount", sortable: true, render: (f) => <span className="text-sm font-semibold text-surface-900">₹{f.amount}</span> },
    { key: "status", header: "Status", render: (f) => f.status === "paid" ? <Badge variant="success" dot>Paid</Badge> : f.status === "waived" ? <Badge variant="default" dot>Waived</Badge> : <Badge variant="danger" dot>Pending</Badge> },
    { key: "actions", header: "Actions", width: "140px", render: (f) => f.status === "pending" ? (
      <div className="flex gap-1">
        <button onClick={() => setMarkPaidDialog(f)} className="rounded-lg px-2 py-1 text-xs font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 transition-colors">Mark Paid</button>
        <button onClick={() => setWaiveDialog(f)} className="rounded-lg px-2 py-1 text-xs font-medium text-surface-600 bg-surface-100 hover:bg-surface-200 transition-colors">Waive</button>
      </div>
    ) : <span className="text-xs text-surface-400">—</span> },
  ];

  if (loading) return <div className="space-y-6"><Skeleton className="h-8 w-48" /><div className="grid grid-cols-3 gap-4"><Skeleton className="h-20" /><Skeleton className="h-20" /><Skeleton className="h-20" /></div><Skeleton className="h-96" /></div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div><h1 className="text-2xl font-bold text-surface-900">Fines</h1><p className="text-sm text-surface-500">Manage overdue fines and payments</p></div>
        <Button icon={<Download size={15} />} variant="ghost" size="sm" onClick={handleExport}>Export</Button>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-danger-200 bg-danger-50 p-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-danger-100"><IndianRupee size={18} className="text-danger-600" /></div>
          <div><p className="text-xs text-danger-600 font-medium">Pending</p><p className="text-xl font-bold text-danger-700">₹{totalPending}</p></div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100"><CheckCircle2 size={18} className="text-emerald-600" /></div>
          <div><p className="text-xs text-emerald-600 font-medium">Collected</p><p className="text-xl font-bold text-emerald-700">₹{totalCollected}</p></div>
        </div>
        <div className="rounded-xl border border-surface-200 bg-white p-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-100"><Receipt size={18} className="text-surface-600" /></div>
          <div><p className="text-xs text-surface-500 font-medium">Total Fines</p><p className="text-xl font-bold text-surface-900">{fines.length}</p></div>
        </div>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <SearchInput value={search} onChange={(v) => { setSearch(v); setCurrentPage(1); }} placeholder="Search member, book, fine ID…" className="flex-1 sm:max-w-sm" />
        <Select options={[{ label: "Pending", value: "pending" }, { label: "Paid", value: "paid" }, { label: "Waived", value: "waived" }]} placeholder="All Status" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }} wrapperClassName="sm:w-40" />
      </div>
      {filtered.length > 0 ? (
        <DataTable columns={columns} data={paged} keyExtractor={(f) => f.id} currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
      ) : (
        <EmptyState icon={Receipt} title="No fines found" description={search || statusFilter ? "Try adjusting your filters." : "No fines have been generated yet."} />
      )}
      <ConfirmDialog open={!!waiveDialog} onConfirm={handleWaive} onCancel={() => setWaiveDialog(null)} title="Waive Fine" description={`Waive ₹${waiveDialog?.amount} fine for ${waiveDialog?.memberName}?`} confirmLabel="Waive" variant="warning" />
      <ConfirmDialog open={!!markPaidDialog} onConfirm={handleMarkPaid} onCancel={() => setMarkPaidDialog(null)} title="Mark as Paid" description={`Confirm ₹${markPaidDialog?.amount} payment from ${markPaidDialog?.memberName}?`} confirmLabel="Confirm" variant="info" />
    </div>
  );
}
