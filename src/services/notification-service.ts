import type { DemoDB, Notification } from "@/domain/models";
import { repositories } from "@/repositories";

export function getUserNotifications(db: DemoDB, userId: string): Notification[] {
  return db.notifications
    .filter((n) => n.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function markNotificationRead(id: string): Promise<void> {
  await repositories.notifications.update(id, { read: true });
}

export async function markAllNotificationsRead(userId: string): Promise<void> {
  const all = await repositories.notifications.list();
  await Promise.all(
    all
      .filter((n) => n.userId === userId && !n.read)
      .map((n) => repositories.notifications.update(n.id, { read: true })),
  );
}
