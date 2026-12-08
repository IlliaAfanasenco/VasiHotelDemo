"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Badge, statusTone } from "@/components/ui";
import type { Task } from "@/domain/models";
import { useDb } from "@/hooks/use-demo";
import { useT } from "@/i18n/use-t";
import { cn } from "@/lib/cn";
import { formatDue } from "@/lib/format";
import { assigneeOf, isOverdue, taskLocation } from "@/services/task-service";

/** One tappable task: what, where, when — and who, for people who assign work. */
export function TaskRow({ task, showAssignee }: { task: Task; showAssignee?: boolean }) {
  const t = useT();
  const db = useDb();
  const overdue = isOverdue(task);
  const urgent = task.priority === "urgent" && task.status !== "done";
  const who = showAssignee ? (assigneeOf(db, task)?.name ?? t("task.unassigned")) : undefined;
  return (
    <Link href={`/tasks/${task.id}`} className="group flex min-h-18 items-center gap-3 py-3.5 pr-3 pl-4 hover:bg-surface-muted/50 active:bg-surface-muted">
      <span className="min-w-0 flex-1">
        <span className={cn("block font-medium leading-snug", task.status === "done" && "text-fg-muted")}>{task.title}</span>
        <span className="mt-1 block text-sm text-fg-muted">
          <span className={cn(overdue && "font-medium text-danger")}>{formatDue(task.dueAt)}</span>
          {" · "}
          {taskLocation(db, task)}
          {who && ` · ${who}`}
        </span>
        {(task.status !== "todo" || overdue || urgent) && (
          <span className="mt-2 flex flex-wrap gap-1.5">
            {overdue && <Badge tone="danger">{t("home.overdue")}</Badge>}
            {urgent && <Badge tone="warning">{t("home.urgent")}</Badge>}
            {task.status !== "todo" && <Badge tone={statusTone(task.status)}>{t(`taskStatus.${task.status}`)}</Badge>}
          </span>
        )}
      </span>
      <ChevronRight className="size-5 shrink-0 text-fg-subtle transition-transform group-hover:translate-x-0.5" aria-hidden />
    </Link>
  );
}
