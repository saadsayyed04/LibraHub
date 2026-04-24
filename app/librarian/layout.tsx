"use client";

import { ProtectedRoute } from "@/components/providers";
import { SidebarProvider, Sidebar } from "@/components/layout";
import { Navbar } from "@/components/layout";
import { useAuth } from "@/contexts/AuthContext";
import { useSidebar } from "@/components/layout/Sidebar";
import { cn } from "@/lib/utils";
import { ReactNode } from "react";

function LibrarianContent({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const { collapsed } = useSidebar();

  return (
    <div className="min-h-screen bg-surface-50">
      <Sidebar role="librarian" userName={user?.name} onLogout={logout} />
      <Navbar
        role="librarian"
        userName={user?.name}
        onLogout={logout}
      />
      <main
        className={cn(
          "transition-all duration-300 pt-0",
          collapsed ? "lg:pl-[68px]" : "lg:pl-[280px]"
        )}
      >
        <div className="p-4 sm:p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}

export default function LibrarianLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <ProtectedRoute requiredRole="librarian">
      <SidebarProvider>
        <LibrarianContent>{children}</LibrarianContent>
      </SidebarProvider>
    </ProtectedRoute>
  );
}
