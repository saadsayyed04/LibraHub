"use client";

import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { ReactNode } from "react";

/**
 * Auth layout — redirects logged-in users to their dashboard.
 * Wraps /login and /register pages.
 */
export default function AuthLayout({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (user) {
      router.replace(
        user.role === "librarian"
          ? "/librarian/dashboard"
          : "/student/dashboard"
      );
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-50">
        <div className="flex flex-col items-center gap-3">
          <Loader2 size={32} className="animate-spin text-primary-600" />
          <p className="text-sm text-surface-500">Loading…</p>
        </div>
      </div>
    );
  }

  // If already logged in, show nothing while redirecting
  if (user) return null;

  return <>{children}</>;
}
