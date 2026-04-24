"use client";

import { cn } from "@/lib/utils";
import { Inbox, LucideIcon } from "lucide-react";
import { Button } from "./Button";
import { ReactNode } from "react";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
    icon?: ReactNode;
  };
  className?: string;
}

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center px-6 py-16 text-center animate-fade-in",
        className
      )}
    >
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-100">
        <Icon size={28} className="text-surface-400" />
      </div>
      <h3 className="text-lg font-semibold text-surface-900">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-sm text-sm text-surface-500">
          {description}
        </p>
      )}
      {action && (
        <Button
          onClick={action.onClick}
          icon={action.icon}
          className="mt-6"
          size="md"
        >
          {action.label}
        </Button>
      )}
    </div>
  );
}
