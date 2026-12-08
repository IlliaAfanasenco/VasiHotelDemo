"use client";

import { useState } from "react";
import { Button, ChipGroup, Input, Modal, Select, Textarea } from "@/components/ui";
import type { Priority } from "@/domain/models";
import { newTaskSchema } from "@/domain/schemas";
import { useDb, useScopedData, useSession } from "@/hooks/use-demo";
import { useT } from "@/i18n/use-t";
import { dayKey } from "@/lib/rebase-dates";
import { createTask } from "@/services/task-service";
import { toast } from "@/stores/toast-store";
import { useUiStore, type TaskDraft } from "@/stores/ui-store";

const PRIORITIES: Priority[] = ["low", "medium", "high", "urgent"];

/** Create and assign a task. Opened from anywhere through the UI store. */
export function TaskFormSheet() {
  const t = useT();
  const draft = useUiStore((s) => s.taskDraft);
  const setDraft = useUiStore((s) => s.setTaskDraft);
  return (
    <Modal open={!!draft} onClose={() => setDraft(null)} title={t("taskForm.title")} size="lg">
      {draft && <TaskForm draft={draft} onDone={() => setDraft(null)} />}
    </Modal>
  );
}

function defaultDue() {
  const date = new Date(Date.now() + 2 * 3_600_000);
  return { day: dayKey(date), time: `${String(date.getHours()).padStart(2, "0")}:00` };
}

function TaskForm({ draft, onDone }: { draft: TaskDraft; onDone: () => void }) {
  const t = useT();
  const db = useDb();
  const { user } = useSession();
  const { teams, departments } = useScopedData();
  // Role scope decides which teams can receive work.
  const ownTeamOnly = db.roles.find((r) => r.id === user.roleId)?.scope === "team";
  const options = teams.filter(
    (x) =>
      x.status === "active" &&
      (!ownTeamOnly || x.id === user.teamId) &&
      (!draft.departmentId || x.departmentId === draft.departmentId),
  );

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [teamId, setTeamId] = useState(draft.teamId ?? options[0]?.id ?? "");
  const [assigneeId, setAssigneeId] = useState(draft.assigneeId ?? "");
  const [place, setPlace] = useState("");
  const [due, setDue] = useState(defaultDue);
  const [priority, setPriority] = useState<Priority>("medium");
  const [steps, setSteps] = useState("");
  const [errors, setErrors] = useState<Partial<Record<"title" | "teamId" | "dueAt", string>>>({});
  const [saving, setSaving] = useState(false);

  const people = db.users.filter((u) => u.teamId === teamId);
  const teamLabel = (id: string, name: string, departmentId: string) =>
    departments.length > 1 ? `${departments.find((d) => d.id === departmentId)?.name} · ${name}` : name;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const dueDate = new Date(`${due.day}T${due.time}`);
    const dueAt = Number.isNaN(dueDate.getTime()) ? "" : dueDate.toISOString();
    const parsed = newTaskSchema.safeParse({ title, teamId, dueAt });
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [i.path[0], i.message])));
      return;
    }
    setSaving(true);
    try {
      const [kind, id] = place.split(":");
      await createTask(user.id, {
        title,
        description,
        priority,
        teamId,
        assigneeId: assigneeId || undefined,
        roomId: kind === "room" ? id : undefined,
        locationId: kind === "location" ? id : undefined,
        dueAt,
        steps: steps.split("\n").map((s) => s.trim()).filter(Boolean),
      });
      toast.success(t("taskForm.created"));
      onDone();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("shell.somethingWrong"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <Input
        label={t("taskForm.name")}
        placeholder={t("taskForm.namePlaceholder")}
        value={title}
        error={errors.title}
        onChange={(e) => {
          setTitle(e.target.value);
          setErrors((x) => ({ ...x, title: undefined }));
        }}
        data-autofocus
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label={t("taskForm.team")}
          value={teamId}
          error={errors.teamId}
          options={options.map((x) => ({ value: x.id, label: teamLabel(x.id, x.name, x.departmentId) }))}
          onChange={(e) => {
            setTeamId(e.target.value);
            setAssigneeId("");
          }}
        />
        <Select
          label={t("taskForm.assignee")}
          value={assigneeId}
          options={[{ value: "", label: t("taskForm.nobody") }, ...people.map((u) => ({ value: u.id, label: u.name }))]}
          onChange={(e) => setAssigneeId(e.target.value)}
        />
      </div>
      <div className="grid grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-3">
        <Input label={t("taskForm.due")} type="date" value={due.day} error={errors.dueAt} onChange={(e) => setDue({ ...due, day: e.target.value })} />
        <Input label={t("taskForm.time")} type="time" value={due.time} onChange={(e) => setDue({ ...due, time: e.target.value })} />
      </div>
      <ChipGroup
        legend={t("taskForm.priority")}
        value={priority}
        onChange={(v) => setPriority(v as Priority)}
        options={PRIORITIES.map((p) => ({ value: p, label: t(`priority.${p}`) }))}
      />
      <Select
        label={t("taskForm.where")}
        value={place}
        onChange={(e) => setPlace(e.target.value)}
        options={[
          { value: "", label: t("taskForm.noPlace") },
          ...db.rooms.map((r) => ({ value: `room:${r.id}`, label: t("taskForm.room", { number: r.number }) })),
          ...db.locations.map((l) => ({ value: `location:${l.id}`, label: l.name })),
        ]}
      />
      <Textarea label={t("taskForm.description")} rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
      <Textarea label={t("taskForm.steps")} placeholder={t("taskForm.stepsPlaceholder")} rows={3} value={steps} onChange={(e) => setSteps(e.target.value)} />
      <Button type="submit" size="lg" loading={saving}>
        {t("taskForm.submit")}
      </Button>
    </form>
  );
}
