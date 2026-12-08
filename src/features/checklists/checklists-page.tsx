"use client";

import { CheckCircle2, RotateCcw } from "lucide-react";
import { ModulePage } from "@/components/shared/module-page";
import { Button, Card, EmptyState, ProgressBar } from "@/components/ui";
import type { Checklist } from "@/domain/models";
import { CheckRow } from "@/features/tasks/check-row";
import { useDb, useScopedData, useSession } from "@/hooks/use-demo";
import { useT } from "@/i18n/use-t";
import { checklistProgress, resetChecklist, toggleChecklistItem } from "@/services/checklist-service";
import { toast } from "@/stores/toast-store";

export function ChecklistsPage() {
  const t = useT();
  const { checklists } = useScopedData();
  return (
    <ModulePage moduleId="checklists">
      {checklists.length === 0 ? (
        <EmptyState title={t("checklists.empty")} />
      ) : (
        <ul className="grid items-start gap-4 xl:grid-cols-2">
          {checklists.map((c) => (
            <li key={c.id}>
              <ChecklistCard checklist={c} />
            </li>
          ))}
        </ul>
      )}
    </ModulePage>
  );
}

function ChecklistCard({ checklist }: { checklist: Checklist }) {
  const t = useT();
  const db = useDb();
  const { user, can } = useSession();
  const { done, total } = checklistProgress(checklist);
  const team = db.teams.find((x) => x.id === checklist.teamId);
  const complete = done === total;

  return (
    <Card className="overflow-hidden">
      <div className="p-4 pb-3">
        <p className="eyebrow text-accent-strong">
          {team?.name} · {t(`checklists.frequency.${checklist.frequency}`)}
        </p>
        <div className="mt-1.5 flex items-center justify-between gap-3">
          <h2 className="font-display text-xl">{checklist.title}</h2>
          {complete ? (
            <span className="flex items-center gap-1 text-sm text-success">
              <CheckCircle2 className="size-4" aria-hidden />
              {t("checklists.complete")}
            </span>
          ) : (
            <span className="text-sm text-fg-muted tabular-nums">{t("checklists.progress", { done, total })}</span>
          )}
        </div>
        <ProgressBar value={done} max={total} label={checklist.title} className="mt-3" />
      </div>
      <ul className="divide-y divide-border border-t border-border">
        {checklist.items.map((item) => (
          <li key={item.id}>
            <CheckRow label={item.label} checked={item.done} onToggle={() => toggleChecklistItem(checklist.id, item.id, user.id)} />
          </li>
        ))}
      </ul>
      {can("tasks.review") && done > 0 && (
        <div className="border-t border-border p-2">
          <Button
            variant="ghost"
            className="w-full"
            onClick={async () => {
              await resetChecklist(checklist.id);
              toast.success(t("checklists.resetDone"));
            }}
          >
            <RotateCcw className="size-4" aria-hidden />
            {t("checklists.reset")}
          </Button>
        </div>
      )}
    </Card>
  );
}
