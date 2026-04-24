"use client";

import { cn } from "@/lib/utils";
import {
  Bell,
  Menu,
  X,
  BookOpen,
  LogOut,
  User,
  LucideIcon,
  LayoutDashboard,
  Users,
  ArrowLeftRight,
  Receipt,
  BarChart3,
  Settings,
  ClipboardList,
  Library,
  History,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useSidebar } from "./Sidebar";

interface NavbarProps {
  role: "librarian" | "student";
  userName?: string;
  notificationCount?: number;
  onLogout?: () => void;
}

interface MobileNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

const librarianMobileNav: MobileNavItem[] = [
  { label: "Dashboard", href: "/librarian/dashboard", icon: LayoutDashboard },
  { label: "Books", href: "/librarian/books", icon: BookOpen },
  { label: "Members", href: "/librarian/members", icon: Users },
  { label: "Checkout / Return", href: "/librarian/checkout", icon: ArrowLeftRight },
  { label: "Fines", href: "/librarian/fines", icon: Receipt },
  { label: "Reports", href: "/librarian/reports", icon: BarChart3 },
  { label: "Settings", href: "/librarian/settings", icon: Settings },
  { label: "Activity Logs", href: "/librarian/activity-logs", icon: ClipboardList },
];

const studentMobileNav: MobileNavItem[] = [
  { label: "Dashboard", href: "/student/dashboard", icon: LayoutDashboard },
  { label: "Browse Books", href: "/student/books", icon: BookOpen },
  { label: "My Books", href: "/student/my-books", icon: Library },
  { label: "History", href: "/student/history", icon: History },
  { label: "Fines", href: "/student/fines", icon: Receipt },
  { label: "Notifications", href: "/student/notifications", icon: Bell },
  { label: "Profile", href: "/student/profile", icon: User },
];

export function Navbar({
  role,
  userName,
  notificationCount = 0,
  onLogout,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const { collapsed } = useSidebar();
  const mobileNav = role === "librarian" ? librarianMobileNav : studentMobileNav;

  // Get page title from path
  const getPageTitle = () => {
    const segments = pathname.split("/").filter(Boolean);
    const lastSegment = segments[segments.length - 1] || "dashboard";
    return lastSegment
      .replace(/-/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
  };

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-30 flex h-16 items-center border-b border-surface-200 bg-white/80 backdrop-blur-xl transition-all duration-300",
          // Offset for sidebar on desktop
          collapsed ? "lg:pl-[68px]" : "lg:pl-[280px]"
        )}
      >
        <div className="flex w-full items-center justify-between px-4 sm:px-6">
          {/* Left: Mobile menu + Page title */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-surface-500 hover:bg-surface-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
            <h1 className="text-lg font-semibold text-surface-900">
              {getPageTitle()}
            </h1>
          </div>

          {/* Right: Notifications + User */}
          <div className="flex items-center gap-2">
            {/* Notification bell */}
            <Link
              href={
                role === "librarian"
                  ? "/librarian/dashboard"
                  : "/student/notifications"
              }
              className="relative rounded-lg p-2 text-surface-500 transition-colors hover:bg-surface-100 hover:text-surface-700"
            >
              <Bell size={20} />
              {notificationCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-danger-500 px-1 text-[10px] font-bold text-white animate-scale-in">
                  {notificationCount > 99 ? "99+" : notificationCount}
                </span>
              )}
            </Link>

            {/* User avatar */}
            <div className="hidden items-center gap-2 rounded-xl border border-surface-200 px-3 py-1.5 sm:flex">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-100 text-xs font-bold text-primary-700">
                {userName?.charAt(0)?.toUpperCase() || "U"}
              </div>
              <span className="text-sm font-medium text-surface-700 max-w-[120px] truncate">
                {userName || "User"}
              </span>
            </div>

            {/* Logout (desktop) */}
            {onLogout && (
              <button
                onClick={onLogout}
                className="hidden rounded-lg p-2 text-surface-400 transition-colors hover:bg-danger-50 hover:text-danger-600 sm:block"
                title="Logout"
              >
                <LogOut size={18} />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ---- Mobile Sidebar Overlay ---- */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Overlay */}
          <div
            className="absolute inset-0 bg-surface-900/50 backdrop-blur-sm animate-fade-in"
            onClick={() => setMobileOpen(false)}
          />

          {/* Panel */}
          <div className="absolute left-0 top-0 h-full w-[280px] bg-white shadow-xl animate-slide-in-left">
            {/* Header */}
            <div className="flex h-16 items-center justify-between border-b border-surface-200 px-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600 text-white">
                  <BookOpen size={18} />
                </div>
                <span className="text-lg font-bold tracking-tight text-surface-900">
                  Libra<span className="text-primary-600">Hub</span>
                </span>
              </div>
              <button
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-surface-400 hover:bg-surface-100"
              >
                <X size={18} />
              </button>
            </div>

            {/* User info */}
            <div className="mx-4 mt-4 rounded-lg bg-surface-50 px-3 py-2.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-100 text-sm font-bold text-primary-700">
                  {userName?.charAt(0)?.toUpperCase() || "U"}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-surface-900 truncate">
                    {userName || "User"}
                  </p>
                  <p className="text-xs text-surface-400 capitalize">{role}</p>
                </div>
              </div>
            </div>

            {/* Nav items */}
            <nav className="mt-4 space-y-1 px-3">
              {mobileNav.map((item) => {
                const isActive =
                  pathname === item.href ||
                  pathname.startsWith(item.href + "/");
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-primary-50 text-primary-700"
                        : "text-surface-600 hover:bg-surface-50"
                    )}
                  >
                    <item.icon
                      size={20}
                      className={isActive ? "text-primary-600" : "text-surface-400"}
                    />
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* Logout (mobile) */}
            {onLogout && (
              <div className="absolute bottom-0 left-0 right-0 border-t border-surface-200 p-3">
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    onLogout();
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-danger-600 hover:bg-danger-50"
                >
                  <LogOut size={18} />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
