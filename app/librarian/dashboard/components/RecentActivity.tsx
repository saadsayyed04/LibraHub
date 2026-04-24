"use client";

import { useState, useEffect, useCallback } from "react";
import {
  BookOpen,
  UserPlus,
  ArrowLeftRight,
  Receipt,
  RotateCcw,
  Settings,
} from "lucide-react";
import { cn, timeAgo } from "@/lib/utils";
import { fetchActivityLogs } from "@/lib/firestore";
import { ActivityLog } from "@/types";
import { Skeleton } from "@/components/ui/Skeleton";

const actionConfig: Record<string, { icon: typeof BookOpen; color: string; label: string }> = {
  checkout: { icon: ArrowLeftRight, color: "text-blue-600 bg-blue-50", label: "Book checked out" },
  return: { icon: RotateCcw, color: "text-violet-600 bg-violet-50", label: "Book returned" },
  create: { icon: BookOpen, color: "text-primary-600 bg-primary-50", label: "Item created" },
  update: { icon: Settings, color: "text-surface-600 bg-surface-100", label: "Item updated" },
  delete: { icon: BookOpen, color: "text-red-600 bg-red-50", label: "Item deleted" },
  fine_paid: { icon: Receipt, color: "text-emerald-600 bg-emerald-50", label: "Fine paid" },
  fine_waive: { icon: Receipt, color: "text-amber-600 bg-amber-50", label: "Fine waived" },
  renew: { icon: RotateCcw, color: "text-violet-600 bg-violet-50", label: "Book renewed" },
};

function getActivityDetail(log: ActivityLog): string {
  const d = log.details || {};
  const book = (d.bookTitle as string) || "";
  const member = (d.memberName as string) || "";

  switch (log.action) {
    case "checkout":
      return `"${book}" to ${member}`;
    case "return":
      return `"${book}" by ${member}${(d.fineAmount as number) > 0 ? ` · Fine ₹${d.fineAmount}` : ""}`;
    case "create":
      return log.resourceType === "book"
        ? `"${book}" added`
        : log.resourceType === "member"
          ? `${member} registered`
          : `${log.resourceType} created`;
    case "fine_paid":
      return `₹${d.amount || ""} from ${member}`;
    default:
      return `${log.resourceType} ${log.action}`;
  }
}

export function RecentActivity() {
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const logs = await fetchActivityLogs();
      setActivities(logs.slice(0, 10));
    } catch {
      /* silent */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <div className="space-y-2">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-12 rounded-xl" />
        ))}
      </div>
    );
  }

  if (activities.length === 0) {
    return (
      <div className="py-8 text-center text-sm text-surface-400">
        No recent activity yet. Start by adding books or checking out!
      </div>
    );
  }

  return (
    <div className="space-y-1 max-h-[320px] overflow-y-auto pr-1">
      {activities.map((activity, i) => {
        const config = actionConfig[activity.action] || actionConfig.update;
        const IconComponent = config.icon;

        return (
          <div
            key={activity.id}
            className={cn(
              "flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-surface-50",
              i === 0 && "animate-fade-in-up"
            )}
          >
            <div
              className={cn(
                "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                config.color
              )}
            >
              <IconComponent size={15} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-surface-900">
                {config.label}
              </p>
              <p className="text-xs text-surface-500 truncate">
                {getActivityDetail(activity)}
              </p>
            </div>
            <span className="shrink-0 text-[11px] text-surface-400 mt-0.5">
              {timeAgo(activity.timestamp)}
            </span>
          </div>
        );
      })}
    </div>
  );
}
