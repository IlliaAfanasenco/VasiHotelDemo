"use client";

import { BellOff } from "lucide-react";
import { ModulePage } from "@/components/shared/module-page";
import { Button, EmptyState, ListCard } from "@/components/ui";
import { useDb, useSession } from "@/hooks/use-demo";
import { useT } from "@/i18n/use-t";
import { getUserNotifications, markAllNotificationsRead } from "@/services/notification-service";
import { NotificationRow } from "./notification-row";

export function NotificationsPage() {
  const t = useT();
  const db = useDb();
  const { user } = useSession();
  const items = getUserNotifications(db, user.id);
  const unread = items.some((n) => !n.read);

  return (
    <ModulePage
      moduleId="notifications"
      actions={
        <Button variant="secondary" disabled={!unread} onClick={() => markAllNotificationsRead(user.id)}>
          {t("shell.markAllRead")}
        </Button>
      }
    >
      {items.length === 0 ? (
        <EmptyState title={t("shell.noNotifications")} icon={<BellOff className="size-6" aria-hidden />} />
      ) : (
        <ListCard className="max-w-3xl">
          {items.map((n) => (
            <li key={n.id}>
              <NotificationRow notification={n} />
            </li>
          ))}
        </ListCard>
      )}
    </ModulePage>
  );
}
