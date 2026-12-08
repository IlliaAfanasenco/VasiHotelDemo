"use client";

import { Restricted, Unavailable } from "@/components/shared/screen";
import { useScopedData, useSession } from "@/hooks/use-demo";
import { useT } from "@/i18n/use-t";
import { TaskDetail } from "./task-detail";

export function TaskDetailPage({ id }: { id: string }) {
  const t = useT();
  const { can } = useSession();
  const { tasks } = useScopedData();
  const task = tasks.find((x) => x.id === id);

  if (!can("tasks.view")) return <Restricted />;
  if (!task) return <Unavailable backHref="/tasks" title={t("task.notAvailable")} />;
  return <TaskDetail key={task.id} task={task} />;
}
