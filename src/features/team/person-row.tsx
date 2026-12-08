"use client";

import { MessageCircle, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Avatar, Badge, IconButton, type BadgeTone } from "@/components/ui";
import { useDb, useSession } from "@/hooks/use-demo";
import { useT } from "@/i18n/use-t";
import { startDirectConversation } from "@/services/message-service";
import type { PersonStatus, Presence } from "@/services/overview-service";
import { useUiStore } from "@/stores/ui-store";

const TONES: Record<Presence, BadgeTone> = {
  needs_help: "danger",
  working: "info",
  assigned: "neutral",
  waiting: "warning",
  free: "success",
};

/** A colleague, what they are doing now, and one-tap ways to act on it. */
export function PersonRow({ status }: { status: PersonStatus }) {
  const t = useT();
  const router = useRouter();
  const db = useDb();
  const { user, can } = useSession();
  const setTaskDraft = useUiStore((s) => s.setTaskDraft);
  const { user: person, presence, task } = status;
  const first = person.name.split(" ")[0];
  const self = person.id === user.id;

  return (
    <div className="flex min-h-18 items-center gap-3 py-3 pr-2 pl-4">
      <Avatar name={person.name} />
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-medium">{person.name}</span>
          <Badge tone={TONES[presence]}>{t(`presence.${presence}`)}</Badge>
        </p>
        {task ? (
          <Link href={`/tasks/${task.id}`} className="block truncate py-0.5 text-sm text-fg-muted underline-offset-4 hover:underline">
            {task.title}
          </Link>
        ) : (
          <p className="truncate text-sm text-fg-subtle">{person.title}</p>
        )}
      </div>
      {!self && (
        <div className="flex shrink-0">
          <IconButton
            label={t("team.message", { name: first })}
            onClick={async () => router.push(`/messages/${await startDirectConversation(db, user.id, person.id)}`)}
          >
            <MessageCircle className="size-5" strokeWidth={1.7} aria-hidden />
          </IconButton>
          {can("tasks.review") && person.teamId && (
            <IconButton
              label={t("team.assign", { name: first })}
              onClick={() => setTaskDraft({ teamId: person.teamId, assigneeId: person.id })}
            >
              <Plus className="size-5" strokeWidth={1.7} aria-hidden />
            </IconButton>
          )}
        </div>
      )}
    </div>
  );
}
