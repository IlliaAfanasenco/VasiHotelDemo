"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";

interface PanelProps {
  /** Content of the trigger button. */
  trigger: ReactNode;
  triggerLabel: string;
  triggerClassName?: string;
  align?: "start" | "end";
  panelClassName?: string;
  role: "menu" | "dialog";
  children: (close: () => void) => ReactNode;
}

function Disclosure({
  trigger,
  triggerLabel,
  triggerClassName,
  align = "end",
  panelClassName,
  role,
  children,
}: PanelProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  const wasOpen = useRef(false);
  const close = useCallback(() => setOpen(false), []);

  // Return focus to the trigger after closing, unless the user clicked elsewhere.
  useEffect(() => {
    if (open) {
      wasOpen.current = true;
      return;
    }
    if (!wasOpen.current) return;
    wasOpen.current = false;
    const active = document.activeElement;
    if (!active || active === document.body || rootRef.current?.contains(active)) {
      triggerRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const first = rootRef.current?.querySelector<HTMLElement>(
      role === "menu" ? '[role="menuitem"]' : "button, a, input",
    );
    first?.focus();
  }, [open, role]);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      close();
      return;
    }
    if (role !== "menu" || !["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
    const items = Array.from(
      rootRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [],
    );
    if (!items.length) return;
    e.preventDefault();
    const idx = items.indexOf(document.activeElement as HTMLElement);
    const next =
      e.key === "Home" ? 0
      : e.key === "End" ? items.length - 1
      : e.key === "ArrowDown" ? (idx + 1) % items.length
      : (idx - 1 + items.length) % items.length;
    items[next].focus();
  };

  return (
    <div ref={rootRef} className="relative" onKeyDown={onKeyDown}>
      <button
        ref={triggerRef}
        type="button"
        aria-label={triggerLabel}
        aria-haspopup={role}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => setOpen((v) => !v)}
        className={triggerClassName}
      >
        {trigger}
      </button>
      {open && (
        <div
          id={panelId}
          role={role}
          aria-label={triggerLabel}
          className={cn(
            "absolute z-40 mt-2 rounded-xl bg-surface shadow-md ring-1 ring-border animate-[fade-in_0.12s_ease-out]",
            align === "end" ? "right-0" : "left-0",
            panelClassName,
          )}
        >
          {children(close)}
        </div>
      )}
    </div>
  );
}

export interface DropdownItem {
  id: string;
  label: string;
  icon?: ReactNode;
  danger?: boolean;
  onSelect: () => void;
}

export function Dropdown({
  items,
  panelClassName,
  ...rest
}: Omit<PanelProps, "role" | "children"> & { items: DropdownItem[] }) {
  return (
    <Disclosure {...rest} role="menu" panelClassName={cn("min-w-52 p-1", panelClassName)}>
      {(close) =>
        items.map((item) => (
          <button
            key={item.id}
            type="button"
            role="menuitem"
            tabIndex={-1}
            onClick={() => {
              close();
              item.onSelect();
            }}
            className={cn(
              "flex min-h-12 w-full items-center gap-3 rounded-md px-3 text-left text-base lg:min-h-10 lg:text-sm hover:bg-surface-muted focus-visible:bg-surface-muted",
              item.danger ? "text-danger" : "text-fg",
            )}
          >
            {item.icon}
            {item.label}
          </button>
        ))
      }
    </Disclosure>
  );
}

/** Dropdown with arbitrary content (e.g. notifications). */
export function Popover(props: Omit<PanelProps, "role">) {
  return <Disclosure {...props} role="dialog" />;
}
