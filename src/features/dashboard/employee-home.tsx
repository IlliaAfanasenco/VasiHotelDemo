"use client";

import { Camera, FileText, ListChecks, MessageCircle, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { EmptyState, ListCard, ProgressRing, Section } from "@/components/ui";
import { ChecklistsLink } from "@/features/checklists/checklists-link";
import { ConversationRow } from "@/features/messages/conversation-row";
import { TaskList } from "@/features/tasks/task-list";
import { useDb, useScopedData, useSession } from "@/hooks/use-demo";
import { useT } from "@/i18n/use-t";
import { cn } from "@/lib/cn";
import { formatLongDate } from "@/lib/format";
import { getConversationSummaries } from "@/services/message-service";
import { isActionable, isFinished, pickNextTask, sortByDue } from "@/services/task-service";
import { useUiStore } from "@/stores/ui-store";
import { greetingKey } from "./greeting";
import { NextTaskCard } from "./next-task-card";

export function EmployeeHome() {
  const t = useT();
  const db = useDb();
  const { user, team } = useSession();
  const { tasks } = useScopedData();
  const openReport = useUiStore((s) => s.setReportFormOpen);

  const next = pickNextTask(tasks);
  const done = tasks.filter(isFinished).length;
  const left = tasks.length - done;
  const waiting = tasks.filter((x) => x.status === "awaiting_review").length;
  const upcoming = sortByDue(tasks.filter((x) => isActionable(x) && x.id !== next?.id));
  const conversations = getConversationSummaries(db, user.id);
  const unread = conversations.filter((c) => c.unread > 0);
  const unreadTotal = unread.reduce((sum, c) => sum + c.unread, 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="-mx-4 -mt-5 bg-ink px-4 pt-2 pb-14 text-ink-fg sm:rounded-b-2xl">
        <p className="eyebrow text-accent">{formatLongDate(new Date())}</p>
        <div className="mt-3 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h1 className="font-display text-[1.75rem] leading-tight">
              {t(greetingKey(), { name: user.name.split(" ")[0] })}
            </h1>
            <p className="mt-1 text-ink-muted">
              {user.title}
              {team ? ` · ${team.name}` : ""}
            </p>
            <p className="mt-2 text-sm">
              {tasks.length === 0 ? t("home.noTasksToday") : left ? t("home.progressLeft", { count: left }) : t("home.progressDone")}
            </p>
          </div>
          {tasks.length > 0 && <ProgressRing value={done} max={tasks.length} label={t("home.progress")} />}
        </div>
      </div>

      <div className="-mt-16">
        <NextTaskCard task={next} waiting={waiting} />
      </div>

      <nav aria-label={t("home.quick")} className="grid grid-cols-2 gap-3">
        <QuickAction href="/tasks" icon={ListChecks} label={t("home.myTasks")} />
        <QuickAction onClick={() => openReport(true)} icon={FileText} label={t("home.sendReport")} />
        <QuickAction href="/report" icon={Camera} label={t("home.reportProblem")} tone="alert" />
        <QuickAction href="/messages" icon={MessageCircle} label={t("home.messages")} badge={unreadTotal} />
      </nav>

      {unread.length > 0 && (
        <Section title={t("home.newMessages")} href="/messages" linkLabel={t("home.seeAll")}>
          <ListCard>
            {unread.slice(0, 2).map((s) => (
              <li key={s.conversation.id}>
                <ConversationRow summary={s} />
              </li>
            ))}
          </ListCard>
        </Section>
      )}

      <Section title={t("home.upcoming")} href="/tasks" linkLabel={t("home.seeAll")}>
        {upcoming.length ? <TaskList tasks={upcoming.slice(0, 3)} /> : <EmptyState title={t("home.nothingUpcoming")} />}
      </Section>

      <ChecklistsLink />
    </div>
  );
}

function QuickAction({
  href,
  onClick,
  icon: Icon,
  label,
  tone,
  badge,
}: {
  href?: string;
  onClick?: () => void;
  icon: LucideIcon;
  label: string;
  tone?: "alert";
  badge?: number;
}) {
  const cls = "relative flex min-h-26 flex-col items-start justify-between gap-3 rounded-xl bg-surface p-4 text-left font-medium leading-tight shadow-sm transition-transform active:scale-[0.98]";
  const body = (
    <>
      <span className={cn("grid size-11 place-items-center rounded-full", tone === "alert" ? "bg-danger-soft text-danger" : "bg-accent-soft text-accent-strong")}>
        <Icon className="size-5.5" strokeWidth={1.7} aria-hidden />
      </span>
      {label}
      {!!badge && (
        <span className="absolute top-4 right-4 grid min-w-6 place-items-center rounded-full bg-danger px-1.5 text-xs leading-6 text-white">
          {badge}
        </span>
      )}
    </>
  );
  return href ? (
    <Link href={href} className={cls}>
      {body}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={cls}>
      {body}
    </button>
  );
}
