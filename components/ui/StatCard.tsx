"use client";

import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    label: string;
  };
  color?: "blue" | "emerald" | "amber" | "red" | "violet" | "slate";
  className?: string;
}

const colorStyles = {
  blue: {
    iconBg: "bg-primary-100",
    iconColor: "text-primary-600",
    trendUp: "text-emerald-600",
    trendDown: "text-red-600",
  },
  emerald: {
    iconBg: "bg-emerald-100",
    iconColor: "text-emerald-600",
    trendUp: "text-emerald-600",
    trendDown: "text-red-600",
  },
  amber: {
    iconBg: "bg-amber-100",
    iconColor: "text-amber-600",
    trendUp: "text-emerald-600",
    trendDown: "text-red-600",
  },
  red: {
    iconBg: "bg-red-100",
    iconColor: "text-red-600",
    trendUp: "text-emerald-600",
    trendDown: "text-red-600",
  },
  violet: {
    iconBg: "bg-violet-100",
    iconColor: "text-violet-600",
    trendUp: "text-emerald-600",
    trendDown: "text-red-600",
  },
  slate: {
    iconBg: "bg-surface-100",
    iconColor: "text-surface-600",
    trendUp: "text-emerald-600",
    trendDown: "text-red-600",
  },
};

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  color = "blue",
  className,
}: StatCardProps) {
  const styles = colorStyles[color];

  return (
    <div
      className={cn(
        "rounded-2xl border border-surface-200 bg-white p-5 shadow-card",
        "transition-all duration-300 hover:shadow-card-hover hover:-translate-y-0.5",
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-surface-500 truncate">
            {title}
          </p>
          <p className="mt-1.5 text-2xl font-bold tracking-tight text-surface-900">
            {value}
          </p>
          {trend && (
            <p className="mt-1.5 flex items-center gap-1 text-xs font-medium">
              <span
                className={
                  trend.value >= 0 ? styles.trendUp : styles.trendDown
                }
              >
                {trend.value >= 0 ? "↑" : "↓"} {Math.abs(trend.value)}%
              </span>
              <span className="text-surface-400">{trend.label}</span>
            </p>
          )}
          {subtitle && !trend && (
            <p className="mt-1.5 text-xs text-surface-400">{subtitle}</p>
          )}
        </div>
        <div
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
            styles.iconBg
          )}
        >
          <Icon size={20} className={styles.iconColor} />
        </div>
      </div>
    </div>
  );
}
