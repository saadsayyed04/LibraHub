"use client";

import { cn } from "@/lib/utils";

interface SkeletonProps {
  className?: string;
  variant?: "text" | "circular" | "rectangular";
  width?: string | number;
  height?: string | number;
}

export function Skeleton({
  className,
  variant = "text",
  width,
  height,
}: SkeletonProps) {
  return (
    <div
      className={cn(
        "animate-shimmer",
        variant === "text" && "h-4 rounded-md",
        variant === "circular" && "rounded-full",
        variant === "rectangular" && "rounded-xl",
        className
      )}
      style={{ width, height }}
    />
  );
}

// ---- Pre-built skeleton layouts ----

export function StatCardSkeleton() {
  return (
    <div className="rounded-2xl border border-surface-200 bg-white p-5">
      <div className="flex items-start justify-between">
        <div className="flex-1 space-y-3">
          <Skeleton width="60%" />
          <Skeleton width="40%" height={28} className="rounded-lg" />
          <Skeleton width="50%" />
        </div>
        <Skeleton variant="rectangular" width={44} height={44} />
      </div>
    </div>
  );
}

export function TableRowSkeleton({ columns = 5 }: { columns?: number }) {
  return (
    <div className="flex items-center gap-4 border-b border-surface-100 px-4 py-3.5">
      {Array.from({ length: columns }).map((_, i) => (
        <Skeleton key={i} width={`${60 + Math.random() * 30}%`} className="flex-1" />
      ))}
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="rounded-2xl border border-surface-200 bg-white p-5 space-y-4">
      <Skeleton variant="rectangular" height={160} className="w-full" />
      <Skeleton width="70%" />
      <Skeleton width="50%" />
      <Skeleton width="30%" />
    </div>
  );
}
