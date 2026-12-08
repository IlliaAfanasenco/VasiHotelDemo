"use client";

import Link from "next/link";
import { useT } from "@/i18n/use-t";
import { cn } from "@/lib/cn";
import type { WorkSummary } from "@/services/overview-service";

/** The four numbers that matter, on one surface; each opens the matching list. */
export function StatStrip({ summary }: { summary: WorkSummary }) {
  const t = useT();
  const stats = [
    { id: "open", label: t("overview.active"), value: summary.active, tone: "" },
    { id: "review", label: t("overview.review"), value: summary.review, tone: summary.review ? "text-warning" : "" },
    { id: "overdue", label: t("overview.overdue"), value: summary.overdue, tone: summary.overdue ? "text-danger" : "" },
    { id: "done", label: t("overview.done"), value: summary.done, tone: "text-success" },
  ];
  return (
    <ul aria-label={t("overview.summary")} className="grid grid-cols-4 divide-x divide-border rounded-xl bg-surface shadow-sm">
      {stats.map((s) => (
        <li key={s.id} className="min-w-0">
          <Link href={`/tasks?filter=${s.id}`} className="flex min-h-20 flex-col items-center justify-center px-1 py-3 hover:bg-surface-muted/50">
            <span className={cn("font-display text-3xl leading-none tabular-nums lg:text-4xl", s.tone)}>{s.value}</span>
            <span className="mt-1.5 max-w-full truncate text-xs text-fg-muted sm:text-sm">{s.label}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
