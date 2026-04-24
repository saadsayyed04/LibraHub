"use client";

import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, ReactNode } from "react";
import { Loader2 } from "lucide-react";

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole: "librarian" | "member";
}

/**
 * Client-side route guard — redirects unauthenticated users to /login
 * and unauthorized users to their appropriate dashboard.
 */
export function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (user.role !== requiredRole) {
      // Redirect to the correct dashboard
      router.replace(
        user.role === "librarian"
          ? "/librarian/dashboard"
          : "/student/dashboard"
      );
    }
  }, [user, loading, requiredRole, router]);

  // Loading state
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

  // Not authorized
  if (!user || user.role !== requiredRole) {
    return null;
  }

  return <>{children}</>;
}
