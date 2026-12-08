"use client";

import Image from "next/image";
import Link from "next/link";
import { Badge, ProgressBar, type BadgeTone } from "@/components/ui";
import { departmentPhoto } from "@/config/brand";
import type { Department } from "@/domain/models";
import { useScopedData } from "@/hooks/use-demo";
import { useT } from "@/i18n/use-t";
import { healthOf, summarizeWork, type Health } from "@/services/overview-service";

const HEALTH_TONE: Record<Health, BadgeTone> = { attention: "danger", busy: "warning", good: "success" };

export function DepartmentCard({ department }: { department: Department }) {
  const t = useT();
  const { tasks, requests } = useScopedData();
  const summary = summarizeWork(
    tasks.filter((x) => x.departmentId === department.id),
    requests.filter((r) => r.departmentId === department.id),
  );
  const health = healthOf(summary);
  const photo = departmentPhoto(department.slug);
  const planned = department.status === "planned";

  return (
    <Link
      href={`/departments/${department.id}`}
      className="group flex h-full min-w-0 flex-col overflow-hidden rounded-xl bg-surface shadow-sm transition-shadow hover:shadow-md"
    >
      <span className="relative block h-28 bg-ink sm:h-32">
        {photo && (
          <Image
            src={photo}
            alt=""
            fill
            sizes="(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
        <span className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
        <span className="absolute inset-x-4 bottom-3 font-display text-2xl leading-tight text-ink-fg">{department.name}</span>
      </span>
      <span className="flex flex-1 flex-col gap-3 p-4">
        {planned ? (
          <>
            <Badge className="self-start">{t("unit.planned")}</Badge>
            <span className="text-sm text-fg-muted">{t("unit.plannedBody")}</span>
          </>
        ) : (
          <>
            <span className="flex flex-wrap items-center justify-between gap-2">
              <Badge tone={HEALTH_TONE[health]}>{t(`health.${health}`)}</Badge>
              <span className="text-sm text-fg-muted">{t("unit.activeShort", { count: summary.active })}</span>
            </span>
            <span className="mt-auto block">
              <ProgressBar value={summary.done} max={summary.total} label={t("unit.progress", { done: summary.done, total: summary.total })} />
              <span className="mt-1.5 flex flex-wrap justify-between gap-x-3 text-sm text-fg-subtle">
                {t("unit.progress", { done: summary.done, total: summary.total })}
                {summary.overdue > 0 && <span className="text-danger">{t("unit.overdueShort", { count: summary.overdue })}</span>}
              </span>
            </span>
          </>
        )}
      </span>
    </Link>
  );
}
