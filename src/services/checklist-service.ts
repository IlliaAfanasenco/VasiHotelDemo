import type { Checklist } from "@/domain/models";
import { repositories } from "@/repositories";

export function checklistProgress(checklist: Checklist): { done: number; total: number } {
  return { done: checklist.items.filter((i) => i.done).length, total: checklist.items.length };
}

export async function toggleChecklistItem(checklistId: string, itemId: string, actorId: string): Promise<void> {
  const checklist = await repositories.checklists.get(checklistId);
  if (!checklist) return;
  const items = checklist.items.map((i) => (i.id === itemId ? { ...i, done: !i.done } : i));
  await repositories.checklists.update(checklistId, { items });
  if (items.every((i) => i.done)) {
    await repositories.activityLogs.create({
      actorId,
      action: "checklist.completed",
      entityType: "checklist",
      entityId: checklistId,
      summary: `Completed checklist “${checklist.title}”`,
      createdAt: new Date().toISOString(),
    });
  }
}

export async function resetChecklist(checklistId: string): Promise<void> {
  const checklist = await repositories.checklists.get(checklistId);
  if (!checklist) return;
  await repositories.checklists.update(checklistId, { items: checklist.items.map((i) => ({ ...i, done: false })) });
}
