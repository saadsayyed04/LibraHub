"use client";

import { AuthProvider } from "@/contexts/AuthContext";
import { ReactNode } from "react";

/**
 * Wraps children with AuthProvider.
 * Used in layouts that need auth context.
 */
export function AuthWrapper({ children }: { children: ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>;
}
