"use client";

import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  BookOpen,
  Users,
  ArrowLeftRight,
  Receipt,
  BarChart3,
  Settings,
  ClipboardList,
  ChevronLeft,
  ChevronRight,
  LogOut,
  GraduationCap,
  Library,
  Bell,
  History,
  User,
  LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, createContext, useContext, ReactNode } from "react";

// ---- Sidebar context (for collapse state) ----

interface SidebarContextType {
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
}

const SidebarContext = createContext<SidebarContextType>({
  collapsed: false,
  setCollapsed: () => {},
});

export function useSidebar() {
  return useContext(SidebarContext);
}

// ---- Nav item type ----

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: number;
}

// ---- Librarian nav items ----

const librarianNav: NavItem[] = [
  { label: "Dashboard", href: "/librarian/dashboard", icon: LayoutDashboard },
  { label: "Books", href: "/librarian/books", icon: BookOpen },
  { label: "Members", href: "/librarian/members", icon: Users },
  { label: "Checkout / Return", href: "/librarian/checkout", icon: ArrowLeftRight },
  { label: "Fines", href: "/librarian/fines", icon: Receipt },
  { label: "Reports", href: "/librarian/reports", icon: BarChart3 },
  { label: "Settings", href: "/librarian/settings", icon: Settings },
  { label: "Activity Logs", href: "/librarian/activity-logs", icon: ClipboardList },
];

// ---- Student nav items ----

const studentNav: NavItem[] = [
  { label: "Dashboard", href: "/student/dashboard", icon: LayoutDashboard },
  { label: "Browse Books", href: "/student/books", icon: BookOpen },
  { label: "My Books", href: "/student/my-books", icon: Library },
  { label: "History", href: "/student/history", icon: History },
  { label: "Fines", href: "/student/fines", icon: Receipt },
  { label: "Notifications", href: "/student/notifications", icon: Bell },
  { label: "Profile", href: "/student/profile", icon: User },
];

// ---- Sidebar Component ----

interface SidebarProps {
  role: "librarian" | "student";
  userName?: string;
  onLogout?: () => void;
  className?: string;
}

export function SidebarProvider({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <SidebarContext.Provider value={{ collapsed, setCollapsed }}>
      {children}
    </SidebarContext.Provider>
  );
}

export function Sidebar({ role, userName, onLogout, className }: SidebarProps) {
  const pathname = usePathname();
  const { collapsed, setCollapsed } = useSidebar();
  const navItems = role === "librarian" ? librarianNav : studentNav;

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-0 z-40 hidden h-screen flex-col border-r border-surface-200 bg-white transition-all duration-300 lg:flex",
          collapsed ? "w-[68px]" : "w-[280px]",
          className
        )}
      >
        {/* Logo */}
        <div
          className={cn(
            "flex h-16 items-center border-b border-surface-200 px-4",
            collapsed ? "justify-center" : "gap-2.5"
          )}
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-600 text-white">
            <BookOpen size={18} />
          </div>
          {!collapsed && (
            <span className="text-lg font-bold tracking-tight text-surface-900 animate-fade-in">
              Libra<span className="text-primary-600">Hub</span>
            </span>
          )}
        </div>

        {/* Role badge */}
        {!collapsed && (
          <div className="mx-4 mt-4 rounded-lg bg-surface-50 px-3 py-2">
            <div className="flex items-center gap-2">
              {role === "librarian" ? (
                <GraduationCap size={14} className="text-primary-600" />
              ) : (
                <User size={14} className="text-emerald-600" />
              )}
              <span className="text-xs font-medium text-surface-600 capitalize">
                {role}
              </span>
            </div>
            {userName && (
              <p className="mt-0.5 truncate text-xs text-surface-400">
                {userName}
              </p>
            )}
          </div>
        )}

        {/* Nav items */}
        <nav className="mt-4 flex-1 space-y-1 overflow-y-auto px-3">
          {navItems.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150",
                  isActive
                    ? "bg-primary-50 text-primary-700"
                    : "text-surface-600 hover:bg-surface-50 hover:text-surface-900",
                  collapsed && "justify-center px-2"
                )}
              >
                {/* Active indicator */}
                {isActive && (
                  <div className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-primary-600" />
                )}

                <item.icon
                  size={20}
                  className={cn(
                    "shrink-0 transition-colors",
                    isActive ? "text-primary-600" : "text-surface-400 group-hover:text-surface-600"
                  )}
                />

                {!collapsed && (
                  <span className="truncate animate-fade-in">{item.label}</span>
                )}

                {/* Badge */}
                {item.badge && !collapsed && (
                  <span className="ml-auto flex h-5 min-w-[20px] items-center justify-center rounded-full bg-danger-500 px-1.5 text-[10px] font-bold text-white">
                    {item.badge}
                  </span>
                )}

                {/* Tooltip for collapsed state */}
                {collapsed && (
                  <div className="pointer-events-none absolute left-full ml-2 rounded-lg bg-surface-900 px-2.5 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
                    {item.label}
                  </div>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom section */}
        <div className="border-t border-surface-200 p-3 space-y-1">
          {/* Collapse toggle */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm text-surface-500 transition-colors hover:bg-surface-50 hover:text-surface-700"
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
            {!collapsed && <span className="animate-fade-in">Collapse</span>}
          </button>

          {/* Logout */}
          {onLogout && (
            <button
              onClick={onLogout}
              className={cn(
                "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-danger-600 transition-colors hover:bg-danger-50",
                collapsed && "justify-center px-2"
              )}
            >
              <LogOut size={18} />
              {!collapsed && <span className="animate-fade-in">Logout</span>}
            </button>
          )}
        </div>
      </aside>
    </>
  );
}
