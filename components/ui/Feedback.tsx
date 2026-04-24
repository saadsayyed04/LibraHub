"use client";

import { cn } from "@/lib/utils";
import { AlertTriangle, CheckCircle2, Info, XCircle, LucideIcon } from "lucide-react";
import { ReactNode } from "react";

// ---- Confirm Dialog ----

interface ConfirmDialogProps {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "warning" | "info";
  loading?: boolean;
}

const variantConfig: Record<
  string,
  { icon: LucideIcon; iconColor: string; bgColor: string; btnClass: string }
> = {
  danger: {
    icon: XCircle,
    iconColor: "text-danger-600",
    bgColor: "bg-danger-50",
    btnClass: "bg-danger-600 hover:bg-danger-700 text-white",
  },
  warning: {
    icon: AlertTriangle,
    iconColor: "text-warning-600",
    bgColor: "bg-warning-50",
    btnClass: "bg-warning-600 hover:bg-warning-700 text-white",
  },
  info: {
    icon: Info,
    iconColor: "text-primary-600",
    bgColor: "bg-primary-50",
    btnClass: "bg-primary-600 hover:bg-primary-700 text-white",
  },
};

export function ConfirmDialog({
  open,
  onConfirm,
  onCancel,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "danger",
  loading = false,
}: ConfirmDialogProps) {
  if (!open) return null;

  const config = variantConfig[variant];
  const Icon = config.icon;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-surface-900/50 backdrop-blur-sm animate-fade-in"
        onClick={onCancel}
      />
      <div className="relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-modal animate-scale-in">
        <div className="flex flex-col items-center text-center">
          <div
            className={cn(
              "flex h-12 w-12 items-center justify-center rounded-full",
              config.bgColor
            )}
          >
            <Icon size={24} className={config.iconColor} />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-surface-900">
            {title}
          </h3>
          {description && (
            <p className="mt-2 text-sm text-surface-500">{description}</p>
          )}
        </div>
        <div className="mt-6 flex gap-3">
          <button
            onClick={onCancel}
            disabled={loading}
            className="flex-1 rounded-xl border border-surface-300 px-4 py-2.5 text-sm font-semibold text-surface-700 transition-colors hover:bg-surface-50 disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={cn(
              "flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors disabled:opacity-50",
              config.btnClass
            )}
          >
            {loading ? "Processing…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

// ---- Alert Banner ----

interface AlertProps {
  children: ReactNode;
  variant?: "info" | "success" | "warning" | "danger";
  className?: string;
}

const alertConfig: Record<
  string,
  { icon: LucideIcon; bg: string; border: string; text: string; iconColor: string }
> = {
  info: {
    icon: Info,
    bg: "bg-blue-50",
    border: "border-blue-200",
    text: "text-blue-800",
    iconColor: "text-blue-500",
  },
  success: {
    icon: CheckCircle2,
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    text: "text-emerald-800",
    iconColor: "text-emerald-500",
  },
  warning: {
    icon: AlertTriangle,
    bg: "bg-amber-50",
    border: "border-amber-200",
    text: "text-amber-800",
    iconColor: "text-amber-500",
  },
  danger: {
    icon: XCircle,
    bg: "bg-red-50",
    border: "border-red-200",
    text: "text-red-800",
    iconColor: "text-red-500",
  },
};

export function Alert({ children, variant = "info", className }: AlertProps) {
  const config = alertConfig[variant];
  const Icon = config.icon;

  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-xl border px-4 py-3 text-sm",
        config.bg,
        config.border,
        config.text,
        className
      )}
    >
      <Icon size={18} className={cn("mt-0.5 shrink-0", config.iconColor)} />
      <div className="flex-1">{children}</div>
    </div>
  );
}
