"use client";

import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAuth } from "@/contexts/AuthContext";
import { User, Mail, Phone, Hash, Save } from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { doc, getDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { COLLECTIONS } from "@/lib/constants";
import toast from "react-hot-toast";

export default function ProfilePage() {
  const { user } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [enrollment, setEnrollment] = useState("");
  const [memberSince, setMemberSince] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadProfile = useCallback(async () => {
    if (!isFirebaseConfigured || !user?.uid) {
      setForm({ name: user?.name || "", email: user?.email || "", phone: "" });
      setEnrollment(user?.enrollmentNumber || "");
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const snap = await getDoc(doc(db, COLLECTIONS.MEMBERS, user.uid));
      if (snap.exists()) {
        const data = snap.data();
        setForm({
          name: data.name || "",
          email: data.email || "",
          phone: data.phone || "",
        });
        setEnrollment(data.enrollmentNumber || "");
        const joined = data.membershipDate || data.createdAt;
        if (joined?.toDate) setMemberSince(joined.toDate().toLocaleDateString());
        else if (joined) setMemberSince(new Date(joined).toLocaleDateString());
      }
    } catch (err) {
      console.error("Failed to load profile:", err);
    } finally { setLoading(false); }
  }, [user]);

  useEffect(() => { loadProfile(); }, [loadProfile]);

  const handleSave = async () => {
    if (!form.name.trim()) { toast.error("Name is required."); return; }
    if (!user?.uid) { toast.error("Not logged in."); return; }
    setSaving(true);
    try {
      await updateDoc(doc(db, COLLECTIONS.MEMBERS, user.uid), {
        name: form.name.trim(),
        phone: form.phone.trim(),
        updatedAt: serverTimestamp(),
      });
      toast.success("Profile updated successfully.");
    } catch (err) {
      console.error("Save failed:", err);
      toast.error("Failed to save profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-xl space-y-6">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="max-w-xl space-y-6 animate-fade-in">
      <div><h1 className="text-2xl font-bold text-surface-900">Profile</h1><p className="text-sm text-surface-500">Manage your account</p></div>

      <div className="rounded-2xl border border-surface-200 bg-white p-6 shadow-card">
        <div className="flex items-center gap-4 mb-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-100 text-2xl font-bold text-primary-700">
            {form.name?.charAt(0)?.toUpperCase() || "U"}
          </div>
          <div>
            <p className="text-lg font-semibold text-surface-900">{form.name || "Student"}</p>
            <p className="text-sm text-surface-400">{enrollment}</p>
            {memberSince && <p className="text-xs text-surface-400">Member since {memberSince}</p>}
          </div>
        </div>
        <div className="space-y-4">
          <Input label="Full Name" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} icon={<User size={16} />} />
          <Input label="Email" value={form.email} disabled icon={<Mail size={16} />} hint="Email cannot be changed" />
          <Input label="Phone" value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} icon={<Phone size={16} />} placeholder="+91 9876543210" />
          <Input label="Enrollment No." value={enrollment} disabled icon={<Hash size={16} />} />
          <Button onClick={handleSave} loading={saving} icon={<Save size={16} />}>Save Changes</Button>
        </div>
      </div>
    </div>
  );
}
