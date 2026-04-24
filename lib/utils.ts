// ============================================
// Utility Functions
// ============================================

import { Timestamp } from "firebase/firestore";
import { format, formatDistanceToNow, differenceInDays } from "date-fns";

/**
 * Merge CSS class names, filtering out falsy values.
 */
export function cn(...classes: (string | undefined | null | false)[]) {
  return classes.filter(Boolean).join(" ");
}

/**
 * Convert a FirestoreTimestamp (Timestamp | Date | string) to a native JS Date.
 */
export function toJSDate(date: Timestamp | Date | string): Date {
  if (date instanceof Timestamp) return date.toDate();
  if (date instanceof Date) return date;
  return new Date(date);
}

/**
 * Convert a Firestore Timestamp or Date to a formatted date string.
 */
export function formatDate(
  date: Timestamp | Date | string | undefined,
  pattern: string = "MMM dd, yyyy"
): string {
  if (!date) return "—";
  const d =
    date instanceof Timestamp
      ? date.toDate()
      : typeof date === "string"
        ? new Date(date)
        : date;
  return format(d, pattern);
}

/**
 * Human-readable relative time (e.g. "3 days ago").
 */
export function timeAgo(date: Timestamp | Date | string | undefined): string {
  if (!date) return "—";
  const d =
    date instanceof Timestamp
      ? date.toDate()
      : typeof date === "string"
        ? new Date(date)
        : date;
  return formatDistanceToNow(d, { addSuffix: true });
}

/**
 * Days remaining until a due date. Negative = overdue.
 */
export function daysUntilDue(dueDate: Timestamp | Date | string): number {
  const d =
    dueDate instanceof Timestamp
      ? dueDate.toDate()
      : typeof dueDate === "string"
        ? new Date(dueDate)
        : dueDate;
  return differenceInDays(d, new Date());
}

/**
 * Format currency (INR by default).
 */
export function formatCurrency(
  amount: number,
  currency: string = "INR"
): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Truncate string with ellipsis.
 */
export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength) + "…";
}

/**
 * Debounce function for search inputs.
 */
export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

/**
 * Generate a random ID (for client-side use).
 */
export function generateId(): string {
  return (
    Date.now().toString(36) +
    Math.random().toString(36).substring(2, 8)
  );
}

/**
 * Get status color classes for badges.
 */
export function getStatusColor(status: string): string {
  switch (status) {
    case "active":
      return "bg-emerald-100 text-emerald-700";
    case "returned":
      return "bg-blue-100 text-blue-700";
    case "overdue":
      return "bg-red-100 text-red-700";
    case "pending":
      return "bg-amber-100 text-amber-700";
    case "paid":
      return "bg-emerald-100 text-emerald-700";
    case "waived":
      return "bg-slate-100 text-slate-600";
    case "inactive":
      return "bg-slate-100 text-slate-600";
    case "suspended":
      return "bg-red-100 text-red-700";
    default:
      return "bg-slate-100 text-slate-600";
  }
}

/**
 * Get due-date urgency color.
 */
export function getDueDateColor(daysLeft: number): string {
  if (daysLeft < 0) return "text-red-600 font-semibold";
  if (daysLeft <= 2) return "text-red-500";
  if (daysLeft <= 4) return "text-amber-500";
  return "text-emerald-600";
}

/**
 * Parse CSV text to array of objects using first row as headers.
 */
export function parseCSV(text: string): Record<string, string>[] {
  const lines = text.trim().split("\n");
  if (lines.length < 2) return [];
  const headers = lines[0].split(",").map((h) => h.trim().replace(/"/g, ""));
  return lines.slice(1).map((line) => {
    const values = line.split(",").map((v) => v.trim().replace(/"/g, ""));
    const obj: Record<string, string> = {};
    headers.forEach((header, i) => {
      obj[header] = values[i] || "";
    });
    return obj;
  });
}

/**
 * Convert array of objects to CSV string.
 */
export function toCSV(data: Record<string, unknown>[]): string {
  if (data.length === 0) return "";
  const headers = Object.keys(data[0]);
  const csvLines = [
    headers.join(","),
    ...data.map((row) =>
      headers
        .map((h) => {
          const val = String(row[h] ?? "");
          return val.includes(",") ? `"${val}"` : val;
        })
        .join(",")
    ),
  ];
  return csvLines.join("\n");
}

/**
 * Trigger CSV download in the browser.
 */
export function downloadCSV(data: Record<string, unknown>[], filename: string) {
  const csv = toCSV(data);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
