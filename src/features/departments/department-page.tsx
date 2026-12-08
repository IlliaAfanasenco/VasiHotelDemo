"use client";

import { ArrowLeft, MessageCircle, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Restricted } from "@/components/shared/screen";
import { Button, EmptyState, ListCard, Section } from "@/components/ui";
import { departmentPhoto } from "@/config/brand";
import { StatStrip } from "@/features/dashboard/stat-strip";
import { ReportRow } from "@/features/reports/report-row";
import { TaskList } from "@/features/tasks/task-list";
import { PersonRow } from "@/features/team/person-row";
import { useDb, useScopedData, useSession } from "@/hooks/use-demo";
import { useT } from "@/i18n/use-t";
import { cn } from "@/lib/cn";
import { startDirectConversation } from "@/services/message-service";
import { summarizeWork, teamStatus } from "@/services/overview-service";
import { sortByNewest } from "@/services/report-service";
import { isOpen, sortByDue } from "@/services/task-service";
import { useUiStore } from "@/stores/ui-store";

export function DepartmentPage({ id }: { id: string }) {
  const t = useT();
  const router = useRouter();
  const db = useDb();
  const { user, can } = useSession();
  const data = useScopedData();
  const setTaskDraft = useUiStore((s) => s.setTaskDraft);

  if (!can("departments.view")) return <Restricted />;
  const department = data.departments.find((d) => d.id === id);
  if (!department) return <EmptyState title={t("unit.notAvailable")} />;

  const tasks = data.tasks.filter((x) => x.departmentId === id);
  const open = sortByDue(tasks.filter((x) => isOpen(x) || x.status === "awaiting_review"));
  const reports = sortByNewest(data.reports.filter((r) => r.departmentId === id));
  const teams = data.teams.filter((x) => x.departmentId === id);
  const people = teamStatus(data.employees.filter((u) => u.departmentId === id), tasks);
  const manager = db.users.find((u) => u.id === department.managerId);
  const photo = departmentPhoto(department.slug);
  const switchable = data.departments.filter((d) => d.status === "active").sort((a, b) => a.order - b.order);

  return (
    <div className="flex flex-col gap-6">
      {switchable.length > 1 && (
        <nav aria-label={t("unit.switch")} className="flex flex-wrap items-center gap-2">
          <Link href="/departments" aria-label={t("task.back")} className="grid size-11 place-items-center rounded-full bg-surface shadow-sm lg:size-9">
            <ArrowLeft className="size-5" aria-hidden />
          </Link>
          {switchable.map((d) => (
            <Link
              key={d.id}
              href={`/departments/${d.id}`}
              aria-current={d.id === id ? "page" : undefined}
              className={cn(
                "inline-flex min-h-11 items-center rounded-full px-4 lg:min-h-9 lg:text-sm",
                d.id === id ? "bg-ink text-ink-fg" : "bg-surface text-fg-muted shadow-sm hover:text-fg",
              )}
            >
              {d.name}
            </Link>
          ))}
        </nav>
      )}

      <header className="relative flex min-h-44 flex-col justify-end overflow-hidden rounded-2xl bg-ink p-5 text-ink-fg lg:min-h-52 lg:p-7">
        {photo && <Image src={photo} alt="" fill preload sizes="(min-width: 1024px) 75vw, 100vw" className="object-cover" />}
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-ink/10" />
        <div className="relative">
          <h1 className="font-display text-3xl leading-tight lg:text-4xl">{department.name}</h1>
          <p className="mt-1 text-ink-fg/85">{department.description}</p>
          {manager && (
            <p className="mt-1 text-sm text-ink-muted">
              {t("unit.manager")}: {manager.name}
            </p>
          )}
        </div>
      </header>

      {department.status === "planned" ? (
        <EmptyState title={t("unit.planned")} description={t("unit.plannedBody")} />
      ) : (
        <>
          <div className="flex flex-wrap gap-3">
            {can("tasks.review") && (
              <Button onClick={() => setTaskDraft({ departmentId: id })}>
                <Plus className="size-5" aria-hidden />
                {t("overview.newTask")}
              </Button>
            )}
            {manager && manager.id !== user.id && (
              <Button variant="secondary" onClick={async () => router.push(`/messages/${await startDirectConversation(db, user.id, manager.id)}`)}>
                <MessageCircle className="size-5" aria-hidden />
                {t("team.message", { name: manager.name.split(" ")[0] })}
              </Button>
            )}
          </div>

          <StatStrip summary={summarizeWork(tasks)} />

          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <div className="flex min-w-0 flex-col gap-6">
              <Section title={t("unit.tasks")} count={open.length}>
                {open.length ? <TaskList tasks={open} showAssignee /> : <EmptyState title={t("unit.noTasks")} />}
              </Section>
              {reports.length > 0 && (
                <Section title={t("overview.reports")}>
                  <ListCard>
                    {reports.slice(0, 4).map((r) => (
                      <li key={r.id}>
                        <ReportRow report={r} />
                      </li>
                    ))}
                  </ListCard>
                </Section>
              )}
            </div>
            <div className="flex min-w-0 flex-col gap-6">
              <Section title={t("unit.teams")}>
                <ListCard>
                  {teams.map((team) => {
                    const leader = db.users.find((u) => u.id === team.leaderId);
                    const active = tasks.filter((x) => x.teamId === team.id && isOpen(x)).length;
                    return (
                      <li key={team.id} className="flex min-h-15 items-center justify-between gap-3 px-4 py-2.5">
                        <span className="min-w-0">
                          <span className="block font-medium">{team.name}</span>
                          <span className="block text-sm text-fg-muted">
                            {leader ? `${t("unit.leader")}: ${leader.name}` : t("unit.noLeader")}
                          </span>
                        </span>
                        <span className="shrink-0 text-sm text-fg-subtle">
                          {team.status === "planned" ? t("unit.planned") : t("unit.activeShort", { count: active })}
                        </span>
                      </li>
                    );
                  })}
                </ListCard>
              </Section>
              {people.length > 0 && (
                <Section title={t("overview.team")} count={people.length}>
                  <ListCard>
                    {people.map((p) => (
                      <li key={p.user.id}>
                        <PersonRow status={p} />
                      </li>
                    ))}
                  </ListCard>
                </Section>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
