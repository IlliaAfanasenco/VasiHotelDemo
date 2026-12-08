import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export type BadgeTone = "neutral" | "primary" | "success" | "warning" | "danger" | "info";

const tones: Record<BadgeTone, string> = {
  neutral: "bg-neutral-soft text-fg-muted",
  primary: "bg-primary-soft text-primary",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
  info: "bg-info-soft text-info",
};

export function Badge({
  tone = "neutral",
  className,
  ...props
}: ComponentProps<"span"> & { tone?: BadgeTone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[0.8125rem] font-medium whitespace-nowrap",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}

/** Semantic status → tone mapping shared across modules. */
const STATUS_TONES: Record<string, BadgeTone> = {
  done: "success", fulfilled: "success", clean: "success", inspected: "success", active: "success", approved: "success",
  in_progress: "info", occupied: "info", open: "info", awaiting_review: "warning", needs_rework: "danger",
  todo: "neutral", planned: "neutral",
  blocked: "danger", rejected: "danger", out_of_order: "danger", urgent: "danger",
  dirty: "warning", high: "warning",
  medium: "neutral", low: "neutral",
};

export function statusTone(status: string): BadgeTone {
  return STATUS_TONES[status] ?? "neutral";
}
