"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Alert } from "@/components/ui/Feedback";
import {
  BookOpen,
  User,
  Mail,
  Lock,
  Phone,
  Hash,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const { registerMember, error, clearError, loading } = useAuth();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    enrollmentNumber: "",
    password: "",
    confirmPassword: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const updateField = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setValidationError(null);
    clearError();
  };

  const validate = (): boolean => {
    if (!form.name.trim()) {
      setValidationError("Full name is required.");
      return false;
    }
    if (!form.email.trim()) {
      setValidationError("Email is required.");
      return false;
    }
    if (!form.enrollmentNumber.trim()) {
      setValidationError("Enrollment number is required.");
      return false;
    }
    if (form.password.length < 6) {
      setValidationError("Password must be at least 6 characters.");
      return false;
    }
    if (form.password !== form.confirmPassword) {
      setValidationError("Passwords do not match.");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      await registerMember({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        enrollmentNumber: form.enrollmentNumber.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword,
      });
      router.push("/student/dashboard");
    } catch {
      // Error handled in AuthContext
    } finally {
      setSubmitting(false);
    }
  };

  const displayError = validationError || error;

  return (
    <div className="flex min-h-screen">
      {/* ---- Left Panel (decorative) ---- */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between bg-gradient-to-br from-emerald-600 via-emerald-700 to-emerald-900 p-12 text-white relative overflow-hidden">
        <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-emerald-400/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 h-[500px] w-[500px] rounded-full bg-emerald-500/10 blur-3xl" />

        <div className="relative z-10">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
              <BookOpen size={22} />
            </div>
            <span className="text-xl font-bold tracking-tight">
              Libra<span className="text-emerald-200">Hub</span>
            </span>
          </div>
        </div>

        <div className="relative z-10 max-w-md">
          <h2 className="text-3xl font-bold leading-tight">
            Join your library community today
          </h2>
          <p className="mt-4 text-emerald-100 leading-relaxed">
            Create your student account to browse the catalog, borrow books, and
            manage your reading journey.
          </p>

          <div className="mt-10 space-y-4">
            {[
              "Browse thousands of books",
              "Borrow and renew online",
              "Track your reading history",
              "Get due-date reminders",
            ].map((text) => (
              <div key={text} className="flex items-center gap-3">
                <CheckCircle2 size={16} className="shrink-0 text-emerald-300" />
                <span className="text-sm text-emerald-100">{text}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-emerald-300">
          © {new Date().getFullYear()} LibraHub. Built with Next.js & Firebase.
        </p>
      </div>

      {/* ---- Right Panel (form) ---- */}
      <div className="flex flex-1 flex-col items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <BookOpen size={20} />
            </div>
            <span className="text-xl font-bold tracking-tight text-surface-900">
              Libra<span className="text-emerald-600">Hub</span>
            </span>
          </div>

          <h1 className="text-2xl font-bold text-surface-900">
            Create your account
          </h1>
          <p className="mt-1.5 text-sm text-surface-500">
            Register as a student member to get started.
          </p>

          {/* Error */}
          {displayError && (
            <div className="mt-4">
              <Alert variant="danger">{displayError}</Alert>
            </div>
          )}

          {/* Registration form */}
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <Input
              label="Full Name"
              type="text"
              placeholder="John Doe"
              value={form.name}
              onChange={(e) => updateField("name", e.target.value)}
              icon={<User size={16} />}
              required
            />

            <Input
              label="Email Address"
              type="email"
              placeholder="you@university.edu"
              value={form.email}
              onChange={(e) => updateField("email", e.target.value)}
              icon={<Mail size={16} />}
              required
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Phone Number"
                type="tel"
                placeholder="+91 9876543210"
                value={form.phone}
                onChange={(e) => updateField("phone", e.target.value)}
                icon={<Phone size={16} />}
              />
              <Input
                label="Enrollment No."
                type="text"
                placeholder="EN2024001"
                value={form.enrollmentNumber}
                onChange={(e) =>
                  updateField("enrollmentNumber", e.target.value)
                }
                icon={<Hash size={16} />}
                required
              />
            </div>

            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => updateField("password", e.target.value)}
              icon={<Lock size={16} />}
              hint="At least 6 characters"
              required
            />

            <Input
              label="Confirm Password"
              type="password"
              placeholder="••••••••"
              value={form.confirmPassword}
              onChange={(e) =>
                updateField("confirmPassword", e.target.value)
              }
              icon={<Lock size={16} />}
              error={
                form.confirmPassword &&
                form.password !== form.confirmPassword
                  ? "Passwords do not match"
                  : undefined
              }
              required
            />

            <Button
              type="submit"
              fullWidth
              loading={submitting || loading}
              size="lg"
              variant="success"
              icon={submitting ? undefined : <ArrowRight size={16} />}
            >
              {submitting ? "Creating account…" : "Create Account"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-surface-500">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-primary-600 hover:text-primary-700 transition-colors"
            >
              Sign in
            </Link>
          </p>

          <p className="mt-2 text-center text-sm text-surface-400">
            <Link
              href="/"
              className="hover:text-surface-600 transition-colors"
            >
              ← Back to home
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
