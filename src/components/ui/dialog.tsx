"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { IconButton } from "./button";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: "md" | "lg";
}

/**
 * Bottom sheet on phones (reachable with the thumb), centred dialog on larger
 * screens. Built on the native <dialog>: focus trapping, Escape-to-close and an
 * inert background come for free.
 */
export function Modal({ open, onClose, title, description, children, footer, size = "md" }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      // Native autofocus does not fire for React-mounted content; honour data-autofocus.
      dialog.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className={cn(
        "m-0 mt-auto w-full max-w-none bg-transparent p-0 text-fg backdrop:bg-ink/55 backdrop:backdrop-blur-[2px] sm:m-auto",
        size === "lg" ? "sm:max-w-xl" : "sm:max-w-md",
      )}
    >
      {open && (
        <div className="flex max-h-[92dvh] animate-[sheet-in_0.24s_ease-out] flex-col rounded-t-2xl bg-canvas pb-[env(safe-area-inset-bottom)] shadow-md sm:max-h-[86dvh] sm:animate-[fade-in_0.16s_ease-out] sm:rounded-2xl sm:pb-0">
          <div aria-hidden className="mx-auto mt-2 h-1 w-10 rounded-full bg-border-strong sm:hidden" />
          <div className="flex items-start justify-between gap-3 py-3 pr-3 pl-5">
            <div className="min-w-0 pt-1.5">
              <h2 id={titleId} className="font-display text-xl leading-tight">
                {title}
              </h2>
              {description && (
                <p id={descId} className="mt-1 text-sm text-fg-muted">
                  {description}
                </p>
              )}
            </div>
            <IconButton label="Close" onClick={onClose}>
              <X className="size-5" aria-hidden />
            </IconButton>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-1 pb-5">{children}</div>
          {footer && <div className="flex gap-3 border-t border-border px-5 py-3">{footer}</div>}
        </div>
      )}
    </dialog>
  );
}
