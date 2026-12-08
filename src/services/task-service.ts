import type { ChecklistItem, DemoDB, ISODate, Priority, Task, TaskStatus, User } from "@/domain/models";
import { createId } from "@/lib/id";
import { removeMedia, saveMedia } from "@/lib/media-store";
import { repositories } from "@/repositories";

/* ------------------------------ read side ------------------------------ */

const ACTIVE: TaskStatus[] = ["in_progress", "needs_rework", "todo", "blocked"];

export function isOpen(task: Task): boolean {
  return ACTIVE.includes(task.status);
}

/** Work the employee still has to do (includes tasks returned for rework). */
export function isActionable(task: Task): boolean {
  return task.status === "todo" || task.status === "in_progress" || task.status === "needs_rework";
}

/** Tasks the employee has finished from their side (sent for review or approved). */
export function isFinished(task: Task): boolean {
  return task.status === "done" || task.status === "awaiting_review";
}

/** Still to be done and past its deadline. */
export function isOverdue(task: Task, now = Date.now()): boolean {
  return isOpen(task) && new Date(task.dueAt).getTime() < now;
}

export function sortByDue(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => a.dueAt.localeCompare(b.dueAt));
}

/** Work already in progress first, then the earliest deadline. */
export function pickNextTask(tasks: Task[]): Task | undefined {
  const actionable = sortByDue(tasks.filter(isActionable));
  return (
    actionable.find((t) => t.status === "in_progress" || t.status === "needs_rework") ??
    actionable[0]
  );
}

export function taskLocation(db: DemoDB, task: Task): string {
  if (task.roomId) {
    const room = db.rooms.find((r) => r.id === task.roomId);
    const floor = db.locations.find((l) => l.id === room?.locationId);
    return room ? `Room ${room.number}${floor ? ` · ${floor.name}` : ""}` : "Room";
  }
  if (task.locationId) return db.locations.find((l) => l.id === task.locationId)?.name ?? "";
  return db.teams.find((t) => t.id === task.teamId)?.name ?? "";
}

export function stepsProgress(task: Task): { done: number; total: number } {
  const steps = task.steps ?? [];
  return { done: steps.filter((s) => s.done).length, total: steps.length };
}

/** Photos, videos and voice notes that can actually be shown. */
export function getTaskMedia(db: DemoDB, taskId: string) {
  return db.attachments.filter((a) => a.taskId === taskId && (a.dataUrl || a.mediaKey));
}

/** Tasks that wait for a reviewer inside the user's visible set. */
export function awaitingReview(tasks: Task[]): Task[] {
  return tasks.filter((t) => t.status === "awaiting_review");
}

/* ------------------------------ write side ----------------------------- */

async function generalManagerId(): Promise<string | undefined> {
  const [users, roles] = await Promise.all([repositories.users.list(), repositories.roles.list()]);
  const gm = roles.find((r) => r.key === "general_manager");
  return users.find((u) => u.roleId === gm?.id)?.id;
}

async function notify(userIds: Array<string | undefined>, title: string, body: string, href: string) {
  const now = new Date().toISOString();
  const unique = Array.from(new Set(userIds.filter((id): id is string => !!id)));
  await Promise.all(
    unique.map((userId) =>
      repositories.notifications.create({ userId, kind: "task", title, body, read: false, href, createdAt: now }),
    ),
  );
}

async function log(actorId: string, action: string, task: Task, summary: string) {
  await repositories.activityLogs.create({
    actorId,
    action,
    entityType: "task",
    entityId: task.id,
    summary,
    createdAt: new Date().toISOString(),
  });
}

async function mustGet(taskId: string): Promise<Task> {
  const task = await repositories.tasks.get(taskId);
  if (!task) throw new Error("Task not found");
  return task;
}

export async function startTask(taskId: string, actorId: string): Promise<void> {
  const task = await mustGet(taskId);
  if (task.status !== "todo") return;
  const now: ISODate = new Date().toISOString();
  await repositories.tasks.update(taskId, { status: "in_progress", startedAt: now });
  await log(actorId, "task.started", task, `Started “${task.title}”`);
}

export async function toggleStep(taskId: string, stepId: string): Promise<void> {
  const task = await mustGet(taskId);
  if (task.status !== "in_progress" && task.status !== "needs_rework") return;
  const steps: ChecklistItem[] = (task.steps ?? []).map((s) =>
    s.id === stepId ? { ...s, done: !s.done } : s,
  );
  await repositories.tasks.update(taskId, { steps });
}

export async function saveTaskNote(taskId: string, note: string): Promise<void> {
  await repositories.tasks.update(taskId, { note: note.trim() || undefined });
}

export async function addTaskPhoto(taskId: string, actorId: string, name: string, dataUrl: string) {
  await repositories.attachments.create({
    name,
    mimeType: "image/jpeg",
    sizeBytes: Math.round(dataUrl.length * 0.75),
    uploadedById: actorId,
    taskId,
    dataUrl,
  });
}

export async function addTaskMedia(taskId: string, actorId: string, name: string, blob: Blob) {
  const mediaKey = createId("media");
  await saveMedia(mediaKey, blob);
  await repositories.attachments.create({
    name,
    mimeType: blob.type || "application/octet-stream",
    sizeBytes: blob.size,
    uploadedById: actorId,
    taskId,
    mediaKey,
  });
}

export async function removeAttachment(attachmentId: string) {
  const attachment = await repositories.attachments.get(attachmentId);
  if (attachment?.mediaKey) await removeMedia(attachment.mediaKey);
  await repositories.attachments.remove(attachmentId);
}

export interface NewTaskInput {
  title: string;
  description: string;
  priority: Priority;
  teamId: string;
  assigneeId?: string;
  roomId?: string;
  locationId?: string;
  dueAt: ISODate;
  steps: string[];
}

export async function createTask(creatorId: string, input: NewTaskInput): Promise<Task> {
  const team = await repositories.teams.get(input.teamId);
  if (!team) throw new Error("Choose a team");
  const stepPrefix = createId("step");
  const { steps, ...fields } = input;
  const task = await repositories.tasks.create({
    ...fields,
    title: input.title.trim(),
    description: input.description.trim(),
    departmentId: team.departmentId,
    status: "todo",
    createdById: creatorId,
    createdAt: new Date().toISOString(),
    steps: steps.map((label, i) => ({ id: `${stepPrefix}-${i}`, label, done: false })),
  });
  await log(creatorId, "task.created", task, `Created “${task.title}”`);
  if (task.assigneeId && task.assigneeId !== creatorId) {
    await notify([task.assigneeId], "New task assigned", task.title, `/tasks/${task.id}`);
  }
  return task;
}

export async function assignTask(taskId: string, actorId: string, assigneeId: string): Promise<void> {
  const task = await mustGet(taskId);
  if (task.assigneeId === (assigneeId || undefined)) return;
  const assignee = assigneeId ? await repositories.users.get(assigneeId) : undefined;
  await repositories.tasks.update(taskId, { assigneeId: assignee?.id });
  await log(actorId, "task.assigned", task, `Assigned “${task.title}” to ${assignee?.name ?? "nobody"}`);
  if (assignee) await notify([assignee.id], "New task assigned", task.title, `/tasks/${task.id}`);
}

/** Someone cannot continue: the task is parked and the team leader is told. */
export async function blockTask(taskId: string, actorId: string, reason: string): Promise<void> {
  const task = await mustGet(taskId);
  if (!isOpen(task) || task.status === "blocked") return;
  const actor = await repositories.users.get(actorId);
  const team = await repositories.teams.get(task.teamId);
  await repositories.tasks.update(taskId, { status: "blocked", note: reason.trim() || task.note });
  await log(actorId, "task.blocked", task, `Asked for help with “${task.title}”`);
  await notify(
    [team?.leaderId, task.createdById].filter((id) => id !== actorId),
    "Help needed",
    `${actor?.name ?? "A colleague"}: ${reason.trim() || task.title}`,
    `/tasks/${task.id}`,
  );
}

export async function unblockTask(taskId: string, actorId: string): Promise<void> {
  const task = await mustGet(taskId);
  if (task.status !== "blocked") return;
  await repositories.tasks.update(taskId, { status: task.startedAt ? "in_progress" : "todo" });
  await log(actorId, "task.unblocked", task, `Unblocked “${task.title}”`);
  if (task.assigneeId !== actorId) {
    await notify([task.assigneeId], "You can continue", task.title, `/tasks/${task.id}`);
  }
}

export async function completeTask(taskId: string, actorId: string): Promise<void> {
  const task = await mustGet(taskId);
  if (task.status !== "in_progress" && task.status !== "needs_rework") {
    throw new Error("Start the task first");
  }
  const { done, total } = stepsProgress(task);
  if (done < total) throw new Error("Finish all steps first");

  const actor = await repositories.users.get(actorId);
  await repositories.tasks.update(taskId, {
    status: "awaiting_review",
    completedAt: new Date().toISOString(),
    reviewNote: undefined,
  });
  await log(actorId, "task.submitted", task, `Finished “${task.title}” — waiting for review`);
  await notify(
    [await generalManagerId(), task.createdById],
    "Task waiting for review",
    `${actor?.name ?? "A colleague"} finished “${task.title}”.`,
    `/tasks/${task.id}`,
  );
}

export async function reviewTask(
  taskId: string,
  reviewerId: string,
  decision: "approve" | "return",
  note?: string,
): Promise<void> {
  const task = await mustGet(taskId);
  if (task.status !== "awaiting_review") return;
  if (decision === "approve") {
    await repositories.tasks.update(taskId, {
      status: "done",
      reviewedById: reviewerId,
      reviewNote: undefined,
    });
    await log(reviewerId, "task.approved", task, `Approved “${task.title}”`);
    await notify([task.assigneeId], "Task approved", `Your work on “${task.title}” was approved. Well done!`, `/tasks/${task.id}`);
  } else {
    const reviewNote = note?.trim() || "Please check the room again and fix what is missing.";
    await repositories.tasks.update(taskId, {
      status: "needs_rework",
      reviewedById: reviewerId,
      reviewNote,
    });
    await log(reviewerId, "task.returned", task, `Returned “${task.title}” for rework`);
    await notify([task.assigneeId], "Task returned for rework", reviewNote, `/tasks/${task.id}`);
  }
}

export function assigneeOf(db: DemoDB, task: Task): User | undefined {
  return db.users.find((u) => u.id === task.assigneeId);
}
