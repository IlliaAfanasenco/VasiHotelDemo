"use client";

import { Check } from "lucide-react";
import { ListCard, ProgressBar } from "@/components/ui";
import type { Task } from "@/domain/models";
import { useT } from "@/i18n/use-t";
import { cn } from "@/lib/cn";
import { stepsProgress, toggleStep } from "@/services/task-service";
import { CheckRow } from "./check-row";

export function TaskSteps({ task, editable, showLockedHint }: { task: Task; editable: boolean; showLockedHint: boolean }) {
  const t = useT();
  const { done, total } = stepsProgress(task);
  if (!total) return null;
  return (
    <section aria-labelledby="steps-h">
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <h2 id="steps-h" className="font-display text-xl">
          {t("task.stepsHeading")}
        </h2>
        <p className={cn("flex items-center gap-1 text-sm tabular-nums", done === total ? "text-success" : "text-fg-muted")}>
          {done === total && <Check className="size-4" aria-hidden />}
          {t("task.stepsProgress", { done, total })}
        </p>
      </div>
      <ProgressBar value={done} max={total} label={t("task.stepsHeading")} className="mb-3" />
      {showLockedHint && <p className="mb-2 text-fg-muted">{t("task.stepsLocked")}</p>}
      <ListCard>
        {(task.steps ?? []).map((step) => (
          <li key={step.id}>
            <CheckRow label={step.label} checked={step.done} disabled={!editable} onToggle={() => toggleStep(task.id, step.id)} />
          </li>
        ))}
      </ListCard>
    </section>
  );
}
