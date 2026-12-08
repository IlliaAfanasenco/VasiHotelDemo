"use client";

import { Lock, PenSquare } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Avatar, EmptyState, IconButton, ListCard, Modal, Search, Segmented } from "@/components/ui";
import { useDb, useSession } from "@/hooks/use-demo";
import { useT } from "@/i18n/use-t";
import { getContactableUsers, getConversationSummaries, startDirectConversation } from "@/services/message-service";
import { useUiStore } from "@/stores/ui-store";
import { ConversationRow } from "./conversation-row";

type Filter = "all" | "team" | "direct";

export function ConversationList({ activeId }: { activeId?: string }) {
  const t = useT();
  const db = useDb();
  const { user, can } = useSession();
  const [filter, setFilter] = useState<Filter>("all");
  const [picking, setPicking] = useState(false);
  const setConfidentialOpen = useUiStore((s) => s.setConfidentialOpen);

  const all = getConversationSummaries(db, user.id);
  // Private threads stay on top, then everything else by latest activity.
  const shown = [
    ...all.filter((s) => s.conversation.confidential && filter !== "team"),
    ...all.filter((s) => !s.conversation.confidential && (filter === "all" || s.conversation.kind === filter)),
  ];
  const hasPrivate = all.some((s) => s.conversation.confidential);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-[1.75rem] leading-tight">{t("messenger.title")}</h1>
        <IconButton label={t("messenger.newMessage")} variant="primary" className="rounded-full" onClick={() => setPicking(true)}>
          <PenSquare className="size-5" aria-hidden />
        </IconButton>
      </div>
      <Segmented
        label={t("messenger.filter")}
        value={filter}
        onChange={setFilter}
        options={[
          { id: "all", label: t("messenger.all") },
          { id: "team", label: t("messenger.teams") },
          { id: "direct", label: t("messenger.direct") },
        ]}
      />

      {can("confidential.send") && !hasPrivate && (
        <button
          type="button"
          onClick={() => setConfidentialOpen(true)}
          className="flex min-h-18 items-center gap-3 rounded-xl bg-ink px-4 text-left text-ink-fg"
        >
          <Lock className="size-6 shrink-0 text-accent" strokeWidth={1.6} aria-hidden />
          <span>
            <span className="block font-medium">{t("messenger.contactGm")}</span>
            <span className="block text-sm text-ink-muted">{t("messenger.contactGmHint")}</span>
          </span>
        </button>
      )}

      {shown.length === 0 ? (
        <EmptyState title={t("messenger.noConversations")} description={t("messenger.noConversationsBody")} />
      ) : (
        <ListCard>
          {shown.map((s) => (
            <li key={s.conversation.id}>
              <ConversationRow summary={s} active={s.conversation.id === activeId} />
            </li>
          ))}
        </ListCard>
      )}

      <Modal open={picking} onClose={() => setPicking(false)} title={t("messenger.pickPerson")}>
        {picking && <PersonPicker onDone={() => setPicking(false)} />}
      </Modal>
    </div>
  );
}

function PersonPicker({ onDone }: { onDone: () => void }) {
  const t = useT();
  const router = useRouter();
  const db = useDb();
  const { user } = useSession();
  const [query, setQuery] = useState("");
  const people = getContactableUsers(db, user).filter((u) =>
    `${u.name} ${u.title}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <div className="flex flex-col gap-3">
      <Search value={query} onValueChange={setQuery} placeholder={t("demo.search")} />
      {people.length === 0 && <p className="py-6 text-center text-fg-muted">{t("demo.noResults")}</p>}
      <ListCard>
        {people.map((u) => (
          <li key={u.id}>
            <button
              type="button"
              className="flex min-h-16 w-full items-center gap-3 px-4 py-2 text-left hover:bg-surface-muted"
              onClick={async () => {
                const id = await startDirectConversation(db, user.id, u.id);
                onDone();
                router.push(`/messages/${id}`);
              }}
            >
              <Avatar name={u.name} />
              <span className="min-w-0">
                <span className="block truncate font-medium">{u.name}</span>
                <span className="block truncate text-sm text-fg-muted">{u.title}</span>
              </span>
            </button>
          </li>
        ))}
      </ListCard>
    </div>
  );
}
