"use client";

import { ChevronsUpDown } from "lucide-react";
import { Avatar } from "@/components/ui";
import { useSession } from "@/hooks/use-demo";
import { useT } from "@/i18n/use-t";
import { cn } from "@/lib/cn";
import { useUiStore } from "@/stores/ui-store";

/** Always-visible demo role switcher: shows who you are and opens the list. */
export function RoleChip({ tone = "dark", className }: { tone?: "dark" | "light"; className?: string }) {
  const t = useT();
  const { user } = useSession();
  const open = useUiStore((s) => s.setDemoSwitcherOpen);
  return (
    <button
      type="button"
      onClick={() => open(true)}
      aria-label={`${t("demo.title")}. ${t("demo.current")}: ${user.name}`}
      className={cn(
        "inline-flex min-h-11 max-w-full items-center gap-2 rounded-full py-1 pr-3 pl-1 text-sm transition-colors",
        tone === "dark" ? "bg-white/10 text-ink-fg hover:bg-white/15" : "bg-surface text-fg shadow-sm hover:bg-surface-muted",
        className,
      )}
    >
      <Avatar name={user.name} size="sm" />
      <span className="min-w-0 text-left leading-tight">
        <span className={cn("block text-[0.625rem] tracking-[0.14em] uppercase", tone === "dark" ? "text-accent" : "text-accent-strong")}>
          {t("demo.pill")}
        </span>
        <span className="block truncate font-medium">{user.name.split(" ")[0]}</span>
      </span>
      <ChevronsUpDown className="size-4 shrink-0 opacity-60" aria-hidden />
    </button>
  );
}
