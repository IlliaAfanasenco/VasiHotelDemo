"use client";

import { Bell, CheckSquare, Inbox, MessageCircle, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { Notification, NotificationKind } from "@/domain/models";
import { cn } from "@/lib/cn";
import { formatRelative } from "@/lib/format";
import { markNotificationRead } from "@/services/notification-service";

const ICONS: Record<NotificationKind, LucideIcon> = {
  task: CheckSquare,
  request: Inbox,
  message: MessageCircle,
  system: Bell,
};

/** Opening a notification takes you to its subject and marks it read. */
export function NotificationRow({ notification: n, onOpen }: { notification: Notification; onOpen?: () => void }) {
  const Icon = ICONS[n.kind];
  return (
    <Link
      href={n.href ?? "/notifications"}
      onClick={() => {
        void markNotificationRead(n.id);
        onOpen?.();
      }}
      className="flex min-h-16 items-start gap-3 px-4 py-3 hover:bg-surface-muted/50 active:bg-surface-muted"
    >
      <span className={cn("grid size-10 shrink-0 place-items-center rounded-full", n.read ? "bg-neutral-soft text-fg-subtle" : "bg-accent-soft text-accent-strong")}>
        <Icon className="size-5" strokeWidth={1.7} aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className={cn("block leading-snug", !n.read && "font-medium")}>
          {n.title} {!n.read && <span className="sr-only">(unread)</span>}
        </span>
        <span className="line-clamp-2 text-sm text-fg-muted">{n.body}</span>
        <span className="block text-xs text-fg-subtle">{formatRelative(n.createdAt)}</span>
      </span>
      {!n.read && <span aria-hidden className="mt-2 size-2 shrink-0 rounded-full bg-danger" />}
    </Link>
  );
}
