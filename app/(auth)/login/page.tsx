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
  Shield,
  GraduationCap,
  Mail,
  Lock,
  ArrowRight,
  Loader2,
} from "lucide-react";

type LoginRole = "librarian" | "student";

export default function LoginPage() {
  const router = useRouter();
  const { loginAsLibrarian, loginAsMember, error, clearError, loading } =
    useAuth();

  const [role, setRole] = useState<LoginRole>("librarian");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    setSubmitting(true);

    try {
      if (role === "librarian") {
        await loginAsLibrarian(email, password);
        router.push("/librarian/dashboard");
      } else {
        await loginAsMember(email, password);
        router.push("/student/dashboard");
      }
    } catch {
      // Error is handled in AuthContext
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* ---- Left Panel (decorative) ---- */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 p-12 text-white relative overflow-hidden">
        {/* Decorative blobs */}
        <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-primary-400/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 h-[500px] w-[500px] rounded-full bg-primary-500/10 blur-3xl" />

        <div className="relative z-10">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
              <BookOpen size={22} />
            </div>
            <span className="text-xl font-bold tracking-tight">
              Libra<span className="text-primary-200">Hub</span>
            </span>
          </div>
        </div>

        <div className="relative z-10 max-w-md">
          <h2 className="text-3xl font-bold leading-tight">
            Welcome back to your Library Management System
          </h2>
          <p className="mt-4 text-primary-100 leading-relaxed">
            Manage books, members, checkouts, and fines — all from one
            centralized dashboard.
          </p>

          <div className="mt-10 space-y-4">
            {[
              { icon: Shield, text: "Librarian: Full administrative control" },
              { icon: GraduationCap, text: "Student: Browse, borrow & manage books" },
            ].map((item) => (
              <div key={item.text} className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10">
                  <item.icon size={16} />
                </div>
                <span className="text-sm text-primary-100">{item.text}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-primary-300">
          © {new Date().getFullYear()} LibraHub. Built with Next.js & Firebase.
        </p>
      </div>

      {/* ---- Right Panel (form) ---- */}
      <div className="flex flex-1 flex-col items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600 text-white">
              <BookOpen size={20} />
            </div>
            <span className="text-xl font-bold tracking-tight text-surface-900">
              Libra<span className="text-primary-600">Hub</span>
            </span>
          </div>

          <h1 className="text-2xl font-bold text-surface-900">Sign in</h1>
          <p className="mt-1.5 text-sm text-surface-500">
            Choose your role and enter your credentials.
          </p>

          {/* Role tabs */}
          <div className="mt-8 flex rounded-xl bg-surface-100 p-1">
            {(["librarian", "student"] as const).map((r) => (
              <button
                key={r}
                onClick={() => {
                  setRole(r);
                  clearError();
                }}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-all duration-200 ${
                  role === r
                    ? "bg-white text-surface-900 shadow-sm"
                    : "text-surface-500 hover:text-surface-700"
                }`}
              >
                {r === "librarian" ? (
                  <Shield size={16} />
                ) : (
                  <GraduationCap size={16} />
                )}
                <span className="capitalize">{r}</span>
              </button>
            ))}
          </div>

          {/* Error alert */}
          {error && (
            <div className="mt-4">
              <Alert variant="danger">{error}</Alert>
            </div>
          )}

          {/* Login form */}
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <Input
              label="Email address"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              icon={<Mail size={16} />}
              required
              autoComplete="email"
            />

            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              icon={<Lock size={16} />}
              required
              autoComplete="current-password"
            />

            <Button
              type="submit"
              fullWidth
              loading={submitting || loading}
              size="lg"
              icon={
                submitting ? undefined : <ArrowRight size={16} />
              }
            >
              {submitting ? "Signing in…" : "Sign in"}
            </Button>
          </form>

          {/* Register link (students only) */}
          {role === "student" && (
            <p className="mt-6 text-center text-sm text-surface-500">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="font-semibold text-primary-600 hover:text-primary-700 transition-colors"
              >
                Register here
              </Link>
            </p>
          )}

          {/* Back to home */}
          <p className="mt-4 text-center text-sm text-surface-400">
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
