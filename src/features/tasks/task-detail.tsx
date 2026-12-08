"use client";

import { CheckCircle2, Clock, Hourglass, LifeBuoy, MapPin, RotateCcw, type LucideIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { ScreenBar } from "@/components/shared/screen";
import { Badge, Button, LinkButton, Select, statusTone, SuccessState, Textarea } from "@/components/ui";
import type { Task } from "@/domain/models";
import { useDb, useScopedData, useSession } from "@/hooks/use-demo";
import { useT } from "@/i18n/use-t";
import { cn } from "@/lib/cn";
import { formatDue } from "@/lib/format";
import { assigneeOf, assignTask, isOpen, isOverdue, pickNextTask, saveTaskNote, taskLocation } from "@/services/task-service";
import { toast } from "@/stores/toast-store";
import { TaskActions } from "./task-actions";
import { TaskAttachments } from "./task-attachments";
import { TaskSteps } from "./task-steps";

export function TaskDetail({ task }: { task: Task }) {
  const t = useT();
  const router = useRouter();
  const db = useDb();
  const { user, can } = useSession();
  const { tasks, employees } = useScopedData();
  const assignee = assigneeOf(db, task);
  const isAssignee = task.assigneeId === user.id;
  const editable = isAssignee && (task.status === "in_progress" || task.status === "needs_rework");
  const canReview = can("tasks.review") && task.status === "awaiting_review";
  const canAssign = can("tasks.review") && task.status !== "done" && task.status !== "awaiting_review";
  const [note, setNote] = useState(task.note ?? "");
  const [sent, setSent] = useState(false);

  if (sent) {
    const next = pickNextTask(tasks);
    return (
      <div className="flex min-h-dvh flex-col justify-center lg:min-h-[70dvh]">
        <SuccessState title={t("task.sentTitle")} description={t("task.sentBody", { title: task.title })}>
          {next && (
            <Button size="lg" onClick={() => router.push(`/tasks/${next.id}`)}>
              {t("task.nextOne")}: {next.title}
            </Button>
          )}
          <LinkButton href="/" size="lg" variant="secondary">
            {t("shell.backHome")}
          </LinkButton>
        </SuccessState>
      </div>
    );
  }

  const people = employees.filter((u) => u.teamId === task.teamId || u.id === task.assigneeId);

  return (
    <div className="mx-auto flex min-h-dvh max-w-3xl flex-col lg:min-h-0">
      <ScreenBar backHref="/tasks">
        <Badge tone={statusTone(task.status)}>{t(`taskStatus.${task.status}`)}</Badge>
      </ScreenBar>

      <div className="flex flex-1 flex-col gap-6 pt-4 pb-6">
        <header>
          {(task.priority === "urgent" || task.priority === "high") && (
            <p className={cn("eyebrow mb-2", task.priority === "urgent" ? "text-danger" : "text-warning")}>
              {t(`priority.${task.priority}`)}
            </p>
          )}
          <h1 className="font-display text-[1.75rem] leading-tight">{task.title}</h1>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-fg-muted">
            <li className="flex items-center gap-2">
              <MapPin className="size-5 shrink-0 text-accent-strong" strokeWidth={1.7} aria-hidden />
              {taskLocation(db, task)}
            </li>
            <li className={cn("flex items-center gap-2", isOverdue(task) && "font-medium text-danger")}>
              <Clock className="size-5 shrink-0 text-accent-strong" strokeWidth={1.7} aria-hidden />
              {t("home.due", { time: formatDue(task.dueAt) })}
            </li>
          </ul>
          {task.description && <p className="mt-4 text-lg">{task.description}</p>}
        </header>

        {task.status === "needs_rework" && task.reviewNote && (
          <Notice tone="danger" icon={RotateCcw} title={t("task.returnedTitle")}>
            {task.reviewNote}
          </Notice>
        )}
        {task.status === "blocked" && (
          <Notice tone="danger" icon={LifeBuoy} title={t("task.blockedTitle")}>
            {task.note}
          </Notice>
        )}
        {task.status === "awaiting_review" && (
          <Notice tone="warning" icon={Hourglass} title={t("task.waiting")}>
            {canReview ? t("task.reviewBody", { name: assignee?.name ?? "" }) : t("task.waitingBody")}
          </Notice>
        )}
        {task.status === "done" && <Notice tone="success" icon={CheckCircle2} title={t("task.approvedTitle")} />}

        {canAssign ? (
          <Select
            label={t("task.assignedTo")}
            value={task.assigneeId ?? ""}
            options={[{ value: "", label: t("task.unassigned") }, ...people.map((u) => ({ value: u.id, label: `${u.name} · ${u.title}` }))]}
            onChange={async (e) => {
              await assignTask(task.id, user.id, e.target.value);
              toast.success(t("task.assigned"));
            }}
          />
        ) : (
          !isAssignee && (
            <p className="text-fg-muted">
              {t("task.assignedTo")}: <span className="font-medium text-fg">{assignee?.name ?? t("task.unassigned")}</span>
            </p>
          )
        )}

        <TaskSteps task={task} editable={editable} showLockedHint={isAssignee && task.status === "todo"} />
        <TaskAttachments taskId={task.id} editable={editable} />

        {editable ? (
          <Textarea
            label={t("task.noteLabel")}
            placeholder={t("task.notePlaceholder")}
            value={note}
            rows={3}
            onChange={(e) => setNote(e.target.value)}
            onBlur={() => note !== (task.note ?? "") && saveTaskNote(task.id, note)}
          />
        ) : (
          task.note &&
          task.status !== "blocked" && (
            <section>
              <h2 className="mb-2 font-display text-xl">{t("task.employeeComment")}</h2>
              <p className="rounded-xl bg-surface p-4 shadow-sm">{task.note}</p>
            </section>
          )
        )}
      </div>

      {(isAssignee || can("tasks.review")) && (isOpen(task) || task.status === "awaiting_review") && (
        <TaskActions task={task} note={note} onCompleted={() => setSent(true)} />
      )}
    </div>
  );
}

const NOTICE_TONES = {
  danger: "bg-danger-soft text-danger",
  warning: "bg-warning-soft text-warning",
  success: "bg-success-soft text-success",
};

function Notice({
  tone,
  icon: Icon,
  title,
  children,
}: {
  tone: keyof typeof NOTICE_TONES;
  icon: LucideIcon;
  title: string;
  children?: ReactNode;
}) {
  return (
    <section className={cn("flex animate-rise gap-3 rounded-xl p-4", NOTICE_TONES[tone])}>
      <Icon className="mt-0.5 size-6 shrink-0" strokeWidth={1.7} aria-hidden />
      <div className="min-w-0">
        <p className="font-medium">{title}</p>
        {children && <p className="text-fg">{children}</p>}
      </div>
    </section>
  );
}
