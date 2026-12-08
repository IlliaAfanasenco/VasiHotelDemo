"use client";

import { Lock, Users } from "lucide-react";
import Link from "next/link";
import { Avatar } from "@/components/ui";
import { useSession } from "@/hooks/use-demo";
import { useT } from "@/i18n/use-t";
import { cn } from "@/lib/cn";
import { formatRelative } from "@/lib/format";
import type { ConversationSummary } from "@/services/message-service";

export function ConversationAvatar({ summary, size = "lg" }: { summary: ConversationSummary; size?: "md" | "lg" }) {
  const box = size === "lg" ? "size-12" : "size-10";
  if (summary.conversation.confidential) {
    return (
      <span className={cn("grid shrink-0 place-items-center rounded-full bg-ink text-accent", box)} aria-hidden>
        <Lock className="size-5" strokeWidth={1.7} />
      </span>
    );
  }
  if (summary.other) return <Avatar name={summary.other.name} size={size} />;
  return (
    <span className={cn("grid shrink-0 place-items-center rounded-full bg-primary-soft text-primary", box)} aria-hidden>
      <Users className="size-5" strokeWidth={1.7} />
    </span>
  );
}

export function ConversationRow({ summary: s, active }: { summary: ConversationSummary; active?: boolean }) {
  const t = useT();
  const { user } = useSession();
  const mine = s.last?.senderId === user.id;
  return (
    <Link
      href={`/messages/${s.conversation.id}`}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex min-h-18 items-center gap-3 px-4 py-3 active:bg-surface-muted",
        active ? "bg-accent-soft" : "hover:bg-surface-muted/50",
      )}
    >
      <ConversationAvatar summary={s} />
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-2">
          <span className={cn("truncate", s.unread ? "font-medium" : "")}>{s.title}</span>
          {s.last && <span className="shrink-0 text-xs text-fg-subtle">{formatRelative(s.last.createdAt)}</span>}
        </span>
        <span className="flex items-center justify-between gap-2">
          <span className={cn("truncate text-sm", s.unread ? "text-fg" : "text-fg-muted")}>
            {s.last
              ? `${mine ? t("messenger.you") : (s.lastSenderName?.split(" ")[0] ?? "")}: ${s.last.body}`
              : t("messenger.empty")}
          </span>
          {s.unread > 0 && (
            <span className="grid min-w-6 shrink-0 place-items-center rounded-full bg-primary px-1.5 text-xs leading-6 font-medium text-primary-fg">
              <span aria-hidden>{s.unread}</span>
              <span className="sr-only">{t("messenger.unread", { count: s.unread })}</span>
            </span>
          )}
        </span>
      </span>
    </Link>
  );
}
