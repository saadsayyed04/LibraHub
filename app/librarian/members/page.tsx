"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { DataTable, Column } from "@/components/ui/DataTable";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { SearchInput } from "@/components/ui/SearchInput";
import { ConfirmDialog } from "@/components/ui/Feedback";
import { Modal } from "@/components/ui/Modal";
import { Skeleton } from "@/components/ui/Skeleton";
import { Plus, Download, Upload, Edit2, Trash2, Users, UserCheck, UserX, Mail } from "lucide-react";
import { ITEMS_PER_PAGE } from "@/lib/constants";
import { Member, AddMemberForm } from "@/types";
import { fetchMembers, updateMember, deleteMember, exportToCSV } from "@/lib/firestore";
import { isFirebaseConfigured } from "@/lib/firebase";
import { formatDate } from "@/lib/utils";
import toast from "react-hot-toast";

const emptyForm: AddMemberForm = { name: "", email: "", phone: "", enrollmentNumber: "", password: "", membershipDate: new Date().toISOString().split("T")[0] };

export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [deletingMember, setDeletingMember] = useState<Member | null>(null);
  const [form, setForm] = useState<AddMemberForm>(emptyForm);
  const [saving, setSaving] = useState(false);

  const loadMembers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchMembers();
      setMembers(data);
    } catch (err) {
      console.error("Failed to load members:", err);
      toast.error("Failed to load members.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadMembers(); }, [loadMembers]);

  const filtered = useMemo(() => {
    let result = [...members];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter((m) => m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q) || m.enrollmentNumber.toLowerCase().includes(q));
    }
    if (statusFilter) result = result.filter((m) => m.status === statusFilter);
    return result;
  }, [members, search, statusFilter]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paged = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const updateForm = (f: string, v: string) => setForm((p) => ({ ...p, [f]: v }));
  const openAdd = () => { setForm(emptyForm); setEditingMember(null); setShowAddModal(true); };
  const openEdit = (m: Member) => {
    setForm({ name: m.name, email: m.email, phone: m.phone, enrollmentNumber: m.enrollmentNumber, password: "", membershipDate: typeof m.membershipDate === "string" ? m.membershipDate.split("T")[0] : "" });
    setEditingMember(m); setShowAddModal(true);
  };

  const toggleStatus = async (m: Member) => {
    const newStatus = m.status === "active" ? "suspended" : "active";
    try {
      await updateMember(m.uid, { status: newStatus });
      toast.success(`${m.name} ${newStatus === "active" ? "activated" : "suspended"}.`);
      await loadMembers();
    } catch (err) {
      console.error("Toggle failed:", err);
      toast.error("Failed to update status.");
    }
  };

  const handleSave = async () => {
    if (!form.name || !form.email || !form.enrollmentNumber) { toast.error("Fill all required fields."); return; }
    setSaving(true);
    try {
      if (editingMember) {
        await updateMember(editingMember.uid, { name: form.name, email: form.email, phone: form.phone });
        toast.success(`${form.name} updated.`);
      } else {
        // For new members, use the AuthContext registerMember or create via Admin SDK
        // For now, we show a message that registration should go through the register page
        toast.error("New members should register via the registration page, or use Firebase Console.");
        setSaving(false);
        return;
      }
      setShowAddModal(false);
      await loadMembers();
    } catch (err) {
      console.error("Save failed:", err);
      toast.error("Failed to save member.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingMember) return;
    try {
      await deleteMember(deletingMember.uid);
      toast.success(`${deletingMember.name} removed.`);
      setShowDeleteDialog(false); setDeletingMember(null);
      await loadMembers();
    } catch (err) {
      console.error("Delete failed:", err);
      toast.error("Failed to remove member.");
    }
  };

  const handleExport = () => {
    if (filtered.length === 0) { toast.error("No data to export."); return; }
    exportToCSV(filtered.map((m) => ({ Name: m.name, Email: m.email, Phone: m.phone, "Enrollment No": m.enrollmentNumber, "Joined": formatDate(m.membershipDate), Status: m.status })), "members");
    toast.success("Members exported to CSV.");
  };

  const statusBadge = (s: string) => {
    if (s === "active") return <Badge variant="success" dot>Active</Badge>;
    if (s === "suspended") return <Badge variant="danger" dot>Suspended</Badge>;
    return <Badge variant="default" dot>Inactive</Badge>;
  };

  const columns: Column<Member>[] = [
    { key: "name", header: "Member", sortable: true, render: (m) => (
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-100 text-sm font-bold text-primary-700">{m.name.charAt(0)}</div>
        <div className="min-w-0"><p className="text-sm font-medium text-surface-900 truncate max-w-[180px]">{m.name}</p><p className="text-xs text-surface-400">{m.email}</p></div>
      </div>
    )},
    { key: "enrollmentNumber", header: "Enrollment", sortable: true, render: (m) => <span className="text-sm font-mono text-surface-600">{m.enrollmentNumber}</span> },
    { key: "phone", header: "Phone", render: (m) => <span className="text-sm text-surface-600">{m.phone || "—"}</span> },
    { key: "membershipDate", header: "Joined", sortable: true, render: (m) => <span className="text-sm text-surface-500">{formatDate(m.membershipDate)}</span> },
    { key: "status", header: "Status", render: (m) => statusBadge(m.status) },
    { key: "actions", header: "Actions", width: "130px", render: (m) => (
      <div className="flex items-center gap-1">
        <button onClick={() => openEdit(m)} className="rounded-lg p-1.5 text-surface-400 hover:bg-surface-100 hover:text-primary-600 transition-colors" title="Edit"><Edit2 size={15} /></button>
        <button onClick={() => toggleStatus(m)} className="rounded-lg p-1.5 text-surface-400 hover:bg-surface-100 transition-colors" title={m.status === "active" ? "Suspend" : "Activate"}>
          {m.status === "active" ? <UserX size={15} className="hover:text-amber-600" /> : <UserCheck size={15} className="hover:text-emerald-600" />}
        </button>
        <button onClick={() => { setDeletingMember(m); setShowDeleteDialog(true); }} className="rounded-lg p-1.5 text-surface-400 hover:bg-danger-50 hover:text-danger-600 transition-colors" title="Delete"><Trash2 size={15} /></button>
      </div>
    )},
  ];

  if (loading) {
    return <div className="space-y-6 animate-fade-in"><Skeleton className="h-8 w-48" /><Skeleton className="h-10" /><Skeleton className="h-96" /></div>;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div><h1 className="text-2xl font-bold text-surface-900">Members</h1><p className="text-sm text-surface-500">{filtered.length} member{filtered.length !== 1 ? "s" : ""}</p></div>
        <div className="flex items-center gap-2">
          <Button icon={<Download size={15} />} variant="ghost" size="sm" onClick={handleExport}>Export</Button>
          <Button icon={<Plus size={15} />} onClick={openAdd}>Add Member</Button>
        </div>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <SearchInput value={search} onChange={(v) => { setSearch(v); setCurrentPage(1); }} placeholder="Search name, email, enrollment…" className="flex-1 sm:max-w-sm" />
        <Select options={[{ label: "Active", value: "active" }, { label: "Suspended", value: "suspended" }, { label: "Inactive", value: "inactive" }]} placeholder="All Status" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }} wrapperClassName="sm:w-44" />
      </div>
      {filtered.length > 0 ? (
        <DataTable columns={columns} data={paged} keyExtractor={(m) => m.uid} currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
      ) : (
        <EmptyState icon={Users} title="No members found" description={search ? "Try adjusting your search." : "Members will appear when students register."} />
      )}
      <Modal open={showAddModal} onClose={() => setShowAddModal(false)} title={editingMember ? "Edit Member" : "Register New Member"} size="lg" footer={<><Button variant="secondary" onClick={() => setShowAddModal(false)}>Cancel</Button><Button onClick={handleSave} loading={saving}>{editingMember ? "Save" : "Register"}</Button></>}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Full Name *" value={form.name} onChange={(e) => updateForm("name", e.target.value)} wrapperClassName="sm:col-span-2" />
          <Input label="Email *" type="email" value={form.email} onChange={(e) => updateForm("email", e.target.value)} icon={<Mail size={16} />} disabled={!!editingMember} />
          <Input label="Phone" type="tel" value={form.phone} onChange={(e) => updateForm("phone", e.target.value)} />
          <Input label="Enrollment No. *" value={form.enrollmentNumber} onChange={(e) => updateForm("enrollmentNumber", e.target.value)} disabled={!!editingMember} />
        </div>
      </Modal>
      <ConfirmDialog open={showDeleteDialog} onConfirm={handleDelete} onCancel={() => { setShowDeleteDialog(false); setDeletingMember(null); }} title="Remove Member" description={`Remove ${deletingMember?.name}? This cannot be undone.`} confirmLabel="Remove" variant="danger" />
    </div>
  );
}
