"use client";

import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { useKeyboardOpen } from "@/platform/hooks";

export interface TabBarItem {
  key: string;
  label: string;
  icon: LucideIcon;
  active: boolean;
  badge?: number;
  href?: string;
  onClick?: () => void;
}

/** Bottom navigation shared by both workspaces on phones. */
export function TabBar({ items, label, className }: { items: TabBarItem[]; label: string; className?: string }) {
  const keyboardOpen = useKeyboardOpen();
  if (keyboardOpen) return null;
  return (
    <nav
      aria-label={label}
      className={cn(
        "fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur",
        className,
      )}
    >
      <ul className="mx-auto flex max-w-2xl">
        {items.map(({ key, label: text, icon: Icon, active, badge, href, onClick }) => {
          const cls = cn(
            "flex min-h-16 w-full flex-col items-center justify-center gap-0.5 text-xs",
            active ? "font-medium text-primary" : "text-fg-subtle",
          );
          const body = (
            <>
              <span className={cn("relative grid h-8 w-14 place-items-center rounded-full transition-colors", active && "bg-primary-soft")}>
                <Icon className="size-[22px]" strokeWidth={active ? 2.1 : 1.7} aria-hidden />
                {!!badge && (
                  <span className="absolute -top-0.5 right-1.5 grid min-w-5 place-items-center rounded-full bg-danger px-1 text-[11px] leading-5 font-medium text-white">
                    <span aria-hidden>{badge}</span>
                    <span className="sr-only">{badge} new</span>
                  </span>
                )}
              </span>
              {text}
            </>
          );
          return (
            <li key={key} className="min-w-0 flex-1">
              {href ? (
                <Link href={href} aria-current={active ? "page" : undefined} className={cls}>
                  {body}
                </Link>
              ) : (
                <button type="button" onClick={onClick} className={cls}>
                  {body}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
