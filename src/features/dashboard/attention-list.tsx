"use client";

import { Check, CheckCircle2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button, LinkButton } from "@/components/ui";
import { RequestCard } from "@/features/requests/request-card";
import { TaskRow } from "@/features/tasks/task-row";
import type { Task } from "@/domain/models";
import { useDb, useSession } from "@/hooks/use-demo";
import { useT } from "@/i18n/use-t";
import { reviewTask, taskLocation, assigneeOf } from "@/services/task-service";
import { toast } from "@/stores/toast-store";
import type { Attention } from "./use-attention";

const PREVIEW = 3;

/** Everything waiting for this person: reviews, help calls, late work, requests. */
export function AttentionList({ attention }: { attention: Attention }) {
  const t = useT();
  const [all, setAll] = useState(false);

  const items: Array<{ key: string; node: ReactNode }> = [
    ...attention.stuck.map((task) => ({
      key: task.id,
      node: (
        <div className="overflow-hidden rounded-xl border-l-4 border-danger bg-surface shadow-sm">
          <TaskRow task={task} showAssignee />
        </div>
      ),
    })),
    ...attention.review.map((task) => ({ key: task.id, node: <ReviewCard task={task} /> })),
    ...attention.requests.map((r) => ({ key: r.id, node: <RequestCard request={r} /> })),
  ];

  if (!items.length) {
    return (
      <p className="flex items-center gap-3 rounded-xl bg-success-soft p-4 text-success">
        <CheckCircle2 className="size-6 shrink-0" aria-hidden />
        {t("overview.attentionNone")}
      </p>
    );
  }

  return (
    <>
      <ul className="flex flex-col gap-3">
        {(all ? items : items.slice(0, PREVIEW)).map((i) => (
          <li key={i.key}>{i.node}</li>
        ))}
      </ul>
      {items.length > PREVIEW && (
        <Button variant="ghost" className="mt-2 w-full" onClick={() => setAll((v) => !v)} aria-expanded={all}>
          {all ? t("overview.showLess") : t("overview.showMore", { count: items.length - PREVIEW })}
        </Button>
      )}
    </>
  );
}

function ReviewCard({ task }: { task: Task }) {
  const t = useT();
  const db = useDb();
  const { user } = useSession();
  return (
    <article className="rounded-xl border-l-4 border-accent bg-surface p-4 shadow-sm">
      <p className="eyebrow text-accent-strong">{t("overview.finishedBy", { name: assigneeOf(db, task)?.name ?? "" })}</p>
      <h3 className="mt-1.5 font-medium">{task.title}</h3>
      <p className="text-sm text-fg-muted">{taskLocation(db, task)}</p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <LinkButton href={`/tasks/${task.id}`} variant="secondary">
          {t("overview.openTask")}
        </LinkButton>
        <Button
          onClick={async () => {
            await reviewTask(task.id, user.id, "approve");
            toast.success(t("task.toastApproved"));
          }}
        >
          <Check className="size-5" aria-hidden />
          {t("task.approve")}
        </Button>
      </div>
    </article>
  );
}
