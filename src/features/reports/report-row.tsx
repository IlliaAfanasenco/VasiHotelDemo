"use client";

import { AlertTriangle, ChevronRight, ClipboardList, Package, Sun, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui";
import type { Report } from "@/domain/models";
import { useDb, useSession } from "@/hooks/use-demo";
import { useT } from "@/i18n/use-t";
import { cn } from "@/lib/cn";
import { formatRelative } from "@/lib/format";

export const REPORT_ICONS: Record<Report["kind"], LucideIcon> = {
  shift: ClipboardList,
  daily: Sun,
  incident: AlertTriangle,
  inventory: Package,
};

export function ReportRow({ report }: { report: Report }) {
  const t = useT();
  const db = useDb();
  const { user, can } = useSession();
  const Icon = REPORT_ICONS[report.kind];
  const author = db.users.find((u) => u.id === report.authorId);
  const isNew = can("tasks.review") && !report.reviewedById && report.authorId !== user.id;
  return (
    <Link href={`/reports/${report.id}`} className="flex min-h-18 items-center gap-3 py-3 pr-3 pl-4 hover:bg-surface-muted/50 active:bg-surface-muted">
      <span className={cn("grid size-11 shrink-0 place-items-center rounded-full", report.kind === "incident" ? "bg-danger-soft text-danger" : "bg-accent-soft text-accent-strong")}>
        <Icon className="size-5" strokeWidth={1.7} aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-medium leading-snug">{report.title}</span>
        <span className="block truncate text-sm text-fg-muted">{report.summary}</span>
        <span className="block text-sm text-fg-subtle">
          {author?.name} · {formatRelative(report.createdAt)}
        </span>
      </span>
      {isNew && <Badge tone="warning">{t("reports.unread")}</Badge>}
      <ChevronRight className="size-5 shrink-0 text-fg-subtle" aria-hidden />
    </Link>
  );
}
