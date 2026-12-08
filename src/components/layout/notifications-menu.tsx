"use client";

import { Bell } from "lucide-react";
import Link from "next/link";
import { Popover } from "@/components/ui";
import { NotificationRow } from "@/features/notifications/notification-row";
import { useDb, useSession } from "@/hooks/use-demo";
import { useT } from "@/i18n/use-t";
import { cn } from "@/lib/cn";
import { getUserNotifications, markAllNotificationsRead } from "@/services/notification-service";

export function NotificationsMenu({ tone = "light" }: { tone?: "light" | "dark" }) {
  const t = useT();
  const db = useDb();
  const { user, can } = useSession();
  if (!can("notifications.view")) return null;

  const items = getUserNotifications(db, user.id);
  const unread = items.filter((n) => !n.read).length;

  return (
    <Popover
      triggerLabel={`${t("shell.notifications")}${unread ? `, ${t("shell.unreadSuffix", { count: unread })}` : ""}`}
      triggerClassName={cn(
        "relative grid size-12 place-items-center rounded-full lg:size-10",
        tone === "dark" ? "text-ink-fg hover:bg-white/10" : "text-fg-muted hover:bg-surface hover:text-fg",
      )}
      trigger={
        <>
          <Bell className="size-5" strokeWidth={1.7} aria-hidden />
          {unread > 0 && (
            <span aria-hidden className="absolute top-1.5 right-1.5 grid min-w-4 place-items-center rounded-full bg-danger px-1 text-[10px] leading-4 font-medium text-white">
              {unread}
            </span>
          )}
        </>
      }
      // On phones the panel spans the screen under the header instead of hanging off the icon.
      panelClassName="overflow-hidden text-fg max-sm:fixed max-sm:inset-x-3 max-sm:top-[calc(4rem+env(safe-area-inset-top))] max-sm:mt-0 sm:w-96"
    >
      {(close) => (
        <div>
          <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-1">
            <p className="font-display text-lg">{t("shell.notifications")}</p>
            <button
              type="button"
              disabled={!unread}
              onClick={() => markAllNotificationsRead(user.id)}
              className="min-h-11 text-sm font-medium text-accent-strong hover:underline disabled:text-fg-subtle disabled:no-underline"
            >
              {t("shell.markAllRead")}
            </button>
          </div>
          <ul className="max-h-[min(24rem,60dvh)] divide-y divide-border overflow-y-auto">
            {items.length === 0 && <li className="px-4 py-8 text-center text-fg-muted">{t("shell.noNotifications")}</li>}
            {items.slice(0, 6).map((n) => (
              <li key={n.id}>
                <NotificationRow notification={n} onOpen={close} />
              </li>
            ))}
          </ul>
          <Link href="/notifications" onClick={close} className="flex min-h-12 items-center justify-center border-t border-border font-medium text-accent-strong hover:bg-surface-muted">
            {t("shell.viewAll")}
          </Link>
        </div>
      )}
    </Popover>
  );
}
