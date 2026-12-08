"use client";

import { ArrowLeft, ShieldAlert } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { EmptyState } from "@/components/ui";
import { useT } from "@/i18n/use-t";

/** Top bar for detail views (task, chat, report). A plain back link on desktop. */
export function ScreenBar({ backHref, children }: { backHref: string; children?: ReactNode }) {
  const t = useT();
  return (
    <div className="sticky top-0 z-20 -mx-4 flex min-h-16 items-center gap-1 border-b border-border bg-canvas/95 px-2 backdrop-blur md:-mx-6 md:px-4 lg:static lg:mx-0 lg:border-0 lg:bg-transparent lg:px-0">
      <Link href={backHref} aria-label={t("task.back")} className="grid size-12 shrink-0 place-items-center rounded-full hover:bg-surface-muted">
        <ArrowLeft className="size-6" strokeWidth={1.7} aria-hidden />
      </Link>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

/** A detail view whose record does not exist or is outside the role's scope. */
export function Unavailable({ backHref, title }: { backHref: string; title: string }) {
  return (
    <div>
      <ScreenBar backHref={backHref} />
      <EmptyState title={title} className="mt-6" />
    </div>
  );
}

/** Simulated access guard (demo only — not security). */
export function Restricted() {
  const t = useT();
  return (
    <EmptyState
      icon={<ShieldAlert className="size-6" aria-hidden />}
      title={t("shell.restricted")}
      description={t("shell.restrictedBody")}
    />
  );
}
