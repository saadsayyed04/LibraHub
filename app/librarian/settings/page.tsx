"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import { Settings as SettingsIcon, Save, Shield, Bell, Clock, IndianRupee, BookOpen, Users, Trash2 } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/Feedback";
import { fetchSettings, saveSettings } from "@/lib/firestore";
import toast from "react-hot-toast";

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    libraryName: "LibraHub University Library",
    email: "library@university.edu",
    phone: "+91 9876543210",
    location: "Main Campus, Block A",
    finePerDay: "10",
    maxBooks: "5",
    borrowDuration: "14",
    maxRenewals: "2",
    autoRenewal: "false",
    notifications: "true",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showClearDialog, setShowClearDialog] = useState(false);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchSettings();
      if (data) {
        setSettings({
          libraryName: String(data.libraryName || "LibraHub University Library"),
          email: String(data.email || ""),
          phone: String(data.phone || ""),
          location: String(data.location || ""),
          finePerDay: String(data.finePerDay || "10"),
          maxBooks: String(data.maxBooks || "5"),
          borrowDuration: String(data.borrowDuration || "14"),
          maxRenewals: String(data.maxRenewals || "2"),
          autoRenewal: String(data.autoRenewal || "false"),
          notifications: String(data.notifications || "true"),
        });
      }
    } catch { /* use defaults */ }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { loadSettings(); }, [loadSettings]);

  const update = (k: string, v: string) => setSettings((p) => ({ ...p, [k]: v }));

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveSettings({
        libraryName: settings.libraryName,
        email: settings.email,
        phone: settings.phone,
        location: settings.location,
        finePerDay: parseInt(settings.finePerDay) || 10,
        maxBooks: parseInt(settings.maxBooks) || 5,
        borrowDuration: parseInt(settings.borrowDuration) || 14,
        maxRenewals: parseInt(settings.maxRenewals) || 2,
        autoRenewal: settings.autoRenewal === "true",
        notifications: settings.notifications === "true",
      });
      toast.success("Settings saved successfully.");
    } catch (err) {
      console.error("Save failed:", err);
      toast.error("Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="max-w-3xl space-y-6"><Skeleton className="h-8 w-48" /><Skeleton className="h-64" /><Skeleton className="h-48" /><Skeleton className="h-32" /></div>;

  return (
    <div className="max-w-3xl space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-surface-900">Settings</h1>
        <p className="text-sm text-surface-500">Configure your library system</p>
      </div>

      <div className="rounded-2xl border border-surface-200 bg-white p-6 shadow-card">
        <h2 className="text-base font-semibold text-surface-900 flex items-center gap-2 mb-5"><Shield size={18} className="text-primary-600" /> Library Information</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Library Name" value={settings.libraryName} onChange={(e) => update("libraryName", e.target.value)} wrapperClassName="sm:col-span-2" />
          <Input label="Email" type="email" value={settings.email} onChange={(e) => update("email", e.target.value)} />
          <Input label="Phone" value={settings.phone} onChange={(e) => update("phone", e.target.value)} />
          <Input label="Location" value={settings.location} onChange={(e) => update("location", e.target.value)} wrapperClassName="sm:col-span-2" />
        </div>
      </div>

      <div className="rounded-2xl border border-surface-200 bg-white p-6 shadow-card">
        <h2 className="text-base font-semibold text-surface-900 flex items-center gap-2 mb-5"><BookOpen size={18} className="text-emerald-600" /> Borrowing Rules</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Borrow Duration (days)" type="number" value={settings.borrowDuration} onChange={(e) => update("borrowDuration", e.target.value)} icon={<Clock size={16} />} />
          <Input label="Max Books Per Member" type="number" value={settings.maxBooks} onChange={(e) => update("maxBooks", e.target.value)} icon={<Users size={16} />} />
          <Input label="Max Renewals" type="number" value={settings.maxRenewals} onChange={(e) => update("maxRenewals", e.target.value)} />
          <Select label="Auto-Renewal" options={[{ label: "Enabled", value: "true" }, { label: "Disabled", value: "false" }]} value={settings.autoRenewal} onChange={(e) => update("autoRenewal", e.target.value)} />
        </div>
      </div>

      <div className="rounded-2xl border border-surface-200 bg-white p-6 shadow-card">
        <h2 className="text-base font-semibold text-surface-900 flex items-center gap-2 mb-5"><IndianRupee size={18} className="text-amber-600" /> Fine Configuration</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Fine Per Day (₹)" type="number" value={settings.finePerDay} onChange={(e) => update("finePerDay", e.target.value)} icon={<IndianRupee size={16} />} />
          <Select label="Notifications" options={[{ label: "Enabled", value: "true" }, { label: "Disabled", value: "false" }]} value={settings.notifications} onChange={(e) => update("notifications", e.target.value)} />
        </div>
      </div>

      <Button onClick={handleSave} loading={saving} icon={<Save size={16} />} size="lg">Save Settings</Button>

      <div className="rounded-2xl border border-danger-200 bg-danger-50/50 p-6">
        <h2 className="text-base font-semibold text-danger-700 flex items-center gap-2 mb-2"><Trash2 size={18} /> Danger Zone</h2>
        <p className="text-sm text-danger-600 mb-4">These actions are irreversible.</p>
        <Button variant="danger" size="sm" onClick={() => setShowClearDialog(true)}>Clear All Cache</Button>
      </div>

      <ConfirmDialog open={showClearDialog} onConfirm={() => { setShowClearDialog(false); toast.success("Cache cleared."); }} onCancel={() => setShowClearDialog(false)} title="Clear Cache" description="Clear all cached data?" confirmLabel="Clear" variant="danger" />
    </div>
  );
}
