"use client";

import { Plus } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { ModulePage } from "@/components/shared/module-page";
import { Restricted } from "@/components/shared/screen";
import { Button, EmptyState, PageHeader, Segmented, Select } from "@/components/ui";
import type { Task } from "@/domain/models";
import { useScopedData, useSession } from "@/hooks/use-demo";
import { useT } from "@/i18n/use-t";
import { isActionable, isOpen, isOverdue, sortByDue } from "@/services/task-service";
import { useUiStore } from "@/stores/ui-store";
import { ChecklistsLink } from "@/features/checklists/checklists-link";
import { TaskList } from "./task-list";

export function TasksPage() {
  const { role } = useSession();
  return role.scope === "self" ? <EmployeeTasks /> : <ManagementTasks />;
}

type EmployeeTab = "todo" | "waiting" | "done";

function EmployeeTasks() {
  const t = useT();
  const { can } = useSession();
  const { tasks } = useScopedData();
  const [tab, setTab] = useState<EmployeeTab>("todo");

  if (!can("tasks.view")) return <Restricted />;

  const groups: Record<EmployeeTab, Task[]> = {
    todo: sortByDue(tasks.filter((x) => isActionable(x) || x.status === "blocked")),
    waiting: tasks.filter((x) => x.status === "awaiting_review"),
    done: tasks.filter((x) => x.status === "done"),
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={t("home.myTasks")} />
      <Segmented
        label={t("taskList.filter")}
        value={tab}
        onChange={setTab}
        options={[
          { id: "todo", label: t("task.tabTodo"), count: groups.todo.length },
          { id: "waiting", label: t("task.tabWaiting"), count: groups.waiting.length },
          { id: "done", label: t("task.tabDone"), count: groups.done.length },
        ]}
      />
      {groups[tab].length ? (
        <TaskList tasks={groups[tab]} />
      ) : (
        <EmptyState title={t("task.empty")} description={tab === "todo" ? t("task.emptyTodo") : undefined} />
      )}
      <ChecklistsLink />
    </div>
  );
}

const FILTERS = ["open", "review", "overdue", "done", "all"] as const;
type Filter = (typeof FILTERS)[number];

const MATCH: Record<Filter, (task: Task) => boolean> = {
  open: isOpen,
  review: (x) => x.status === "awaiting_review",
  overdue: (x) => isOverdue(x),
  done: (x) => x.status === "done",
  all: () => true,
};

function ManagementTasks() {
  const t = useT();
  const { role, can } = useSession();
  const { tasks, departments, teams } = useScopedData();
  const setTaskDraft = useUiStore((s) => s.setTaskDraft);
  const requested = useSearchParams().get("filter");
  const [filter, setFilter] = useState<Filter>(FILTERS.find((f) => f === requested) ?? "open");
  const [unit, setUnit] = useState("");

  // The General Manager narrows by department, others by team.
  const byDepartment = role.scope === "organization";
  const units = byDepartment ? departments.filter((d) => d.status === "active") : teams.filter((x) => x.status === "active");
  const inUnit = tasks.filter((x) => !unit || (byDepartment ? x.departmentId : x.teamId) === unit);
  const rows = sortByDue(inUnit.filter(MATCH[filter]));

  return (
    <ModulePage
      moduleId="tasks"
      actions={
        can("tasks.review") && (
          <Button onClick={() => setTaskDraft({ departmentId: byDepartment && unit ? unit : undefined })}>
            <Plus className="size-5" aria-hidden />
            {t("taskList.create")}
          </Button>
        )
      }
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Segmented
          label={t("taskList.filter")}
          value={filter}
          onChange={setFilter}
          options={FILTERS.map((f) => ({ id: f, label: t(`taskList.${f}`), count: inUnit.filter(MATCH[f]).length }))}
        />
        {units.length > 1 && (
          <Select
            aria-label={t("taskList.unit")}
            className="w-full sm:w-56"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            options={[
              { value: "", label: byDepartment ? t("taskList.allUnits") : t("taskList.allTeams") },
              ...units.map((u) => ({ value: u.id, label: u.name })),
            ]}
          />
        )}
      </div>
      {rows.length ? <TaskList tasks={rows} showAssignee /> : <EmptyState title={t("taskList.empty")} />}
    </ModulePage>
  );
}
