"use client";

import { Plus } from "lucide-react";
import { ModulePage } from "@/components/shared/module-page";
import { Badge, Button, EmptyState, Section } from "@/components/ui";
import { RequestCard } from "@/features/requests/request-card";
import { TaskList } from "@/features/tasks/task-list";
import { useScopedData, useSession } from "@/hooks/use-demo";
import { useT } from "@/i18n/use-t";
import { openProblems } from "@/services/overview-service";
import { sortByDue } from "@/services/task-service";
import { useUiStore } from "@/stores/ui-store";

const MAINTENANCE_ID = "dep-maintenance";

export function MaintenancePage() {
  const t = useT();
  const { can } = useSession();
  const { requests, maintenanceTasks, rooms, departments } = useScopedData();
  const setTaskDraft = useUiStore((s) => s.setTaskDraft);
  const problems = openProblems(requests);
  const work = sortByDue(maintenanceTasks);
  const outOfOrder = rooms.filter((r) => r.status === "out_of_order");
  const canCreate = can("tasks.review") && departments.some((d) => d.id === MAINTENANCE_ID);

  return (
    <ModulePage
      moduleId="maintenance"
      actions={
        canCreate && (
          <Button onClick={() => setTaskDraft({ departmentId: MAINTENANCE_ID })}>
            <Plus className="size-5" aria-hidden />
            {t("maintenance.newOrder")}
          </Button>
        )
      }
    >
      {outOfOrder.length > 0 && (
        <p className="mb-5 flex flex-wrap items-center gap-2">
          <span className="text-fg-muted">{t("maintenance.outOfOrder")}:</span>
          {outOfOrder.map((r) => (
            <Badge key={r.id} tone="danger">
              {r.number}
            </Badge>
          ))}
        </p>
      )}
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <Section title={t("maintenance.problems")} count={problems.length}>
          {problems.length ? (
            <ul className="flex flex-col gap-3">
              {problems.map((r) => (
                <li key={r.id}>
                  <RequestCard request={r} />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title={t("maintenance.noProblems")} />
          )}
        </Section>
        <Section title={t("maintenance.work")} count={work.length}>
          {work.length ? <TaskList tasks={work} showAssignee /> : <EmptyState title={t("maintenance.noWork")} />}
        </Section>
      </div>
    </ModulePage>
  );
}
