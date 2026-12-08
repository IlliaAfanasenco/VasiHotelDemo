"use client";

import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { useToastStore, type ToastTone } from "@/stores/toast-store";

const icons = { success: CheckCircle2, error: AlertCircle, info: Info } as const;
const tones: Record<ToastTone, string> = { success: "text-accent", error: "text-[#f19a86]", info: "text-[#8fd0d8]" };

/** Appears at the top on phones so it never covers the primary action. */
export function ToastViewport() {
  const toasts = useToastStore((s) => s.toasts);
  const dismiss = useToastStore((s) => s.dismiss);
  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed inset-x-3 top-[calc(0.75rem+env(safe-area-inset-top))] z-[60] flex flex-col items-center gap-2 lg:inset-x-auto lg:top-auto lg:right-6 lg:bottom-6 lg:items-end"
    >
      {toasts.map((t) => {
        const Icon = icons[t.tone];
        return (
          <div
            key={t.id}
            role={t.tone === "error" ? "alert" : "status"}
            className="pointer-events-auto flex w-full max-w-sm animate-rise items-center gap-3 rounded-lg bg-ink py-1.5 pr-1.5 pl-4 text-ink-fg shadow-md"
          >
            <Icon className={cn("size-5 shrink-0", tones[t.tone])} aria-hidden />
            <div className="min-w-0 flex-1 py-1.5">
              <p className="font-medium">{t.title}</p>
              {t.description && <p className="text-sm text-ink-muted">{t.description}</p>}
            </div>
            <button
              type="button"
              aria-label="Dismiss"
              onClick={() => dismiss(t.id)}
              className="grid size-10 shrink-0 place-items-center rounded-md text-ink-muted hover:text-ink-fg"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>
        );
      })}
    </div>
  );
}
