"use client";

import { BedDouble, ChevronRight } from "lucide-react";
import Link from "next/link";
import { Card, ListCard, Section } from "@/components/ui";
import { DepartmentCard } from "@/features/departments/department-card";
import { NotificationRow } from "@/features/notifications/notification-row";
import { ReportRow } from "@/features/reports/report-row";
import { PersonRow } from "@/features/team/person-row";
import { useDb, useScopedData, useSession } from "@/hooks/use-demo";
import { useT } from "@/i18n/use-t";
import { formatRelative } from "@/lib/format";
import { getVisibleActivity } from "@/services/conversation-service";
import { getUserNotifications } from "@/services/notification-service";
import { summarizeWork, teamStatus } from "@/services/overview-service";
import { sortByNewest } from "@/services/report-service";
import { AttentionList } from "./attention-list";
import { OverviewHero } from "./overview-hero";
import { StatStrip } from "./stat-strip";
import { useAttention } from "./use-attention";

export function ManagementHome() {
  const t = useT();
  const db = useDb();
  const data = useScopedData();
  const { user, role } = useSession();
  const attention = useAttention();
  const property = role.scope === "organization";

  const reports = sortByNewest(data.reports).slice(0, 3);
  const updates = getUserNotifications(db, user.id).filter((n) => !n.read).slice(0, 3);
  const activity = getVisibleActivity(db, user, role, new Set(data.tasks.map((x) => x.id))).slice(0, 5);
  // The General Manager sees only people who need help or are mid-task.
  const people = teamStatus(
    data.employees.filter((u) => u.id !== user.id && u.teamId),
    data.tasks,
  ).filter((p) => !property || p.presence === "needs_help" || p.presence === "working");
  const showRooms = property || user.departmentId === "dep-hotel";

  return (
    <div className="flex flex-col gap-6">
      <OverviewHero attention={attention.count} />
      <StatStrip summary={summarizeWork(data.tasks)} />

      {property && (
        <Section title={t("overview.departments")} href="/departments" linkLabel={t("shell.viewAll")}>
          <ul className="grid gap-3 sm:grid-cols-2 lg:gap-4 xl:grid-cols-5">
            {data.departments
              .filter((d) => d.status === "active")
              .sort((a, b) => a.order - b.order)
              .map((d) => (
                <li key={d.id}>
                  <DepartmentCard department={d} />
                </li>
              ))}
          </ul>
        </Section>
      )}

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div className="flex min-w-0 flex-col gap-6">
          <Section title={t("overview.attention")} count={attention.count}>
            <AttentionList attention={attention} />
          </Section>
          {people.length > 0 && (
            <Section title={t("overview.team")} href="/employees" linkLabel={t("shell.viewAll")}>
              <ListCard>
                {people.slice(0, 5).map((p) => (
                  <li key={p.user.id}>
                    <PersonRow status={p} />
                  </li>
                ))}
              </ListCard>
            </Section>
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          {showRooms && (
            <Link href="/rooms" className="flex min-h-18 items-center gap-3 rounded-xl bg-ink px-4 text-ink-fg">
              <BedDouble className="size-6 shrink-0 text-accent" strokeWidth={1.6} aria-hidden />
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{t("overview.rooms")}</span>
                <span className="block text-sm text-ink-muted">
                  {t("overview.roomsLine", {
                    dirty: data.rooms.filter((r) => r.status === "dirty").length,
                    out: data.rooms.filter((r) => r.status === "out_of_order").length,
                  })}
                </span>
              </span>
              <ChevronRight className="size-5 shrink-0 text-ink-muted" aria-hidden />
            </Link>
          )}
          {updates.length > 0 && (
            <Section title={t("overview.updates")} href="/notifications" linkLabel={t("shell.viewAll")}>
              <ListCard>
                {updates.map((n) => (
                  <li key={n.id}>
                    <NotificationRow notification={n} />
                  </li>
                ))}
              </ListCard>
            </Section>
          )}
          {reports.length > 0 && (
            <Section title={t("overview.reports")} href="/reports" linkLabel={t("shell.viewAll")}>
              <ListCard>
                {reports.map((r) => (
                  <li key={r.id}>
                    <ReportRow report={r} />
                  </li>
                ))}
              </ListCard>
            </Section>
          )}
          <Section title={t("overview.activity")}>
            <Card className="p-4">
              {activity.length === 0 ? (
                <p className="text-fg-muted">{t("overview.noActivity")}</p>
              ) : (
                <ol className="flex flex-col gap-4 border-l border-border pl-4">
                  {activity.map((log) => (
                    <li key={log.id} className="relative">
                      <span aria-hidden className="absolute top-2 -left-[1.28rem] size-2 rounded-full bg-accent" />
                      <p className="leading-snug">{log.summary}</p>
                      <p className="text-sm text-fg-subtle">
                        {db.users.find((u) => u.id === log.actorId)?.name} · {formatRelative(log.createdAt)}
                      </p>
                    </li>
                  ))}
                </ol>
              )}
            </Card>
          </Section>
        </div>
      </div>
    </div>
  );
}
