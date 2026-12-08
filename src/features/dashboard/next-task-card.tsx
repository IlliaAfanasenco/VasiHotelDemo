"use client";

import { CheckCircle2, Clock, ListChecks, MapPin } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui";
import type { Task } from "@/domain/models";
import { useDb, useSession } from "@/hooks/use-demo";
import { useT } from "@/i18n/use-t";
import { formatDue } from "@/lib/format";
import { isOverdue, startTask, stepsProgress, taskLocation } from "@/services/task-service";
import { toast } from "@/stores/toast-store";

/** The one thing to do next. */
export function NextTaskCard({ task, waiting }: { task?: Task; waiting: number }) {
  const t = useT();
  const router = useRouter();
  const db = useDb();
  const { user } = useSession();
  const [starting, setStarting] = useState(false);

  if (!task) {
    return (
      <section className="flex flex-col items-center gap-2 rounded-2xl bg-surface p-6 text-center shadow-sm">
        <CheckCircle2 className="size-11 text-success" strokeWidth={1.5} aria-hidden />
        <h2 className="font-display text-2xl">{t("home.caughtUp")}</h2>
        <p className="text-fg-muted">{waiting > 0 ? t("home.waitingReview", { count: waiting }) : t("home.caughtUpBody")}</p>
      </section>
    );
  }

  const label = task.status === "in_progress" ? t("home.continueLabel") : task.status === "needs_rework" ? t("home.reworkLabel") : t("home.nextTask");
  const cta = task.status === "in_progress" ? t("home.continueTask") : task.status === "needs_rework" ? t("home.fixTask") : t("home.startTask");
  const steps = stepsProgress(task);

  async function onPrimary() {
    if (!task) return;
    if (task.status === "todo") {
      setStarting(true);
      try {
        await startTask(task.id, user.id);
        toast.success(t("task.toastStarted"));
      } finally {
        setStarting(false);
      }
    }
    router.push(`/tasks/${task.id}`);
  }

  return (
    <section aria-label={label} className="rounded-2xl bg-surface p-5 shadow-md">
      <p className="eyebrow flex items-center justify-between gap-3 text-accent-strong">
        {label}
        {isOverdue(task) ? (
          <span className="text-danger">{t("home.overdue")}</span>
        ) : (
          task.priority === "urgent" && <span className="text-danger">{t("home.urgent")}</span>
        )}
      </p>
      <h2 className="mt-2 font-display text-2xl leading-tight">
        <Link href={`/tasks/${task.id}`}>{task.title}</Link>
      </h2>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-fg-muted">
        <li className="flex items-center gap-2">
          <MapPin className="size-5 shrink-0" strokeWidth={1.6} aria-hidden />
          {taskLocation(db, task)}
        </li>
        <li className="flex items-center gap-2">
          <Clock className="size-5 shrink-0" strokeWidth={1.6} aria-hidden />
          {t("home.due", { time: formatDue(task.dueAt) })}
        </li>
        {steps.total > 0 && (
          <li className="flex items-center gap-2">
            <ListChecks className="size-5 shrink-0" strokeWidth={1.6} aria-hidden />
            {t("home.steps", { count: steps.total })}
          </li>
        )}
      </ul>
      {task.status === "needs_rework" && task.reviewNote && (
        <p className="mt-3 rounded-lg bg-danger-soft p-3 text-danger">{task.reviewNote}</p>
      )}
      <Button size="lg" loading={starting} onClick={onPrimary} className="mt-5 w-full">
        {cta}
      </Button>
    </section>
  );
}
