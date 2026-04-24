"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { DataTable, Column } from "@/components/ui/DataTable";
import { Badge } from "@/components/ui/Badge";
import { SearchInput } from "@/components/ui/SearchInput";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { ClipboardList, Download, BookOpen, Users, ArrowLeftRight, Receipt, Settings, RotateCcw } from "lucide-react";
import { ITEMS_PER_PAGE } from "@/lib/constants";
import { ActivityLog } from "@/types";
import { fetchActivityLogs, exportToCSV } from "@/lib/firestore";
import { formatDate } from "@/lib/utils";
import toast from "react-hot-toast";

const actionIcons: Record<string, typeof BookOpen> = { checkout: ArrowLeftRight, return: RotateCcw, create: BookOpen, update: Settings, delete: ClipboardList, fine_paid: Receipt, fine_waive: Receipt, renew: RotateCcw };
const actionColors: Record<string, string> = { checkout: "text-blue-600 bg-blue-50", return: "text-violet-600 bg-violet-50", create: "text-emerald-600 bg-emerald-50", update: "text-amber-600 bg-amber-50", delete: "text-danger-600 bg-danger-50", fine_paid: "text-emerald-600 bg-emerald-50", fine_waive: "text-surface-600 bg-surface-100", renew: "text-primary-600 bg-primary-50" };

export default function ActivityLogsPage() {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const loadLogs = useCallback(async () => {
    setLoading(true);
    try { setLogs(await fetchActivityLogs()); } catch { toast.error("Failed to load logs."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { loadLogs(); }, [loadLogs]);

  const filtered = useMemo(() => {
    let r = [...logs];
    if (search) { const q = search.toLowerCase(); r = r.filter((l) => l.librarianName.toLowerCase().includes(q) || l.action.includes(q) || l.resourceId.toLowerCase().includes(q) || JSON.stringify(l.details).toLowerCase().includes(q)); }
    if (actionFilter) r = r.filter((l) => l.action === actionFilter);
    return r;
  }, [logs, search, actionFilter]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paged = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const handleExport = () => {
    if (filtered.length === 0) { toast.error("No data to export."); return; }
    exportToCSV(filtered.map((l) => ({ Action: l.action, Resource: l.resourceType, "Resource ID": l.resourceId, By: l.librarianName, Time: formatDate(l.timestamp), Details: JSON.stringify(l.details) })), "activity_logs");
    toast.success("Logs exported.");
  };

  const columns: Column<ActivityLog>[] = [
    { key: "action", header: "Action", render: (l) => {
      const Icon = actionIcons[l.action] || ClipboardList;
      return (
        <div className="flex items-center gap-2.5">
          <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${actionColors[l.action] || "text-surface-600 bg-surface-100"}`}><Icon size={15} /></div>
          <span className="text-sm font-medium text-surface-900 capitalize">{l.action.replace("_", " ")}</span>
        </div>
      );
    }},
    { key: "resource", header: "Resource", render: (l) => <Badge variant="outline">{l.resourceType}</Badge> },
    { key: "details", header: "Details", render: (l) => {
      const d = l.details as Record<string, unknown>;
      const text = d.bookTitle || d.title || d.name || d.field || l.resourceId;
      return <p className="text-sm text-surface-600 truncate max-w-[200px]">{String(text)}</p>;
    }},
    { key: "librarian", header: "By", render: (l) => <span className="text-sm text-surface-600">{l.librarianName}</span> },
    { key: "timestamp", header: "Time", sortable: true, render: (l) => <span className="text-sm text-surface-500">{formatDate(l.timestamp)}</span> },
  ];

  if (loading) return <div className="space-y-6"><Skeleton className="h-8 w-48" /><Skeleton className="h-10" /><Skeleton className="h-96" /></div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div><h1 className="text-2xl font-bold text-surface-900">Activity Logs</h1><p className="text-sm text-surface-500">{filtered.length} log entries</p></div>
        <Button icon={<Download size={15} />} variant="ghost" size="sm" onClick={handleExport}>Export</Button>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <SearchInput value={search} onChange={(v) => { setSearch(v); setCurrentPage(1); }} placeholder="Search logs…" className="flex-1 sm:max-w-sm" />
        <Select options={[{ label: "Checkout", value: "checkout" }, { label: "Return", value: "return" }, { label: "Create", value: "create" }, { label: "Update", value: "update" }, { label: "Delete", value: "delete" }, { label: "Fine Paid", value: "fine_paid" }, { label: "Renew", value: "renew" }]} placeholder="All Actions" value={actionFilter} onChange={(e) => { setActionFilter(e.target.value); setCurrentPage(1); }} wrapperClassName="sm:w-44" />
      </div>
      {filtered.length > 0 ? (
        <DataTable columns={columns} data={paged} keyExtractor={(l) => l.id} currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
      ) : (
        <EmptyState icon={ClipboardList} title="No logs found" description={search || actionFilter ? "Try adjusting your filters." : "Activity logs will appear as actions are performed."} />
      )}
    </div>
  );
}
