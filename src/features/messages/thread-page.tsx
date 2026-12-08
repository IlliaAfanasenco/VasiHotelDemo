"use client";

import { Lock, Paperclip, SendHorizontal } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ScreenBar, Unavailable } from "@/components/shared/screen";
import { IconButton } from "@/components/ui";
import { workspaceFor } from "@/config/workspace";
import { useDb, useSession } from "@/hooks/use-demo";
import { useT } from "@/i18n/use-t";
import { cn } from "@/lib/cn";
import { formatTime } from "@/lib/format";
import { getConversationSummaries, markConversationRead, sendMessage } from "@/services/message-service";
import { ConversationList } from "./conversation-list";
import { ConversationAvatar } from "./conversation-row";

export function ThreadPage({ id }: { id: string }) {
  const { role } = useSession();
  const split = workspaceFor(role) === "management";
  return (
    <div className={cn(split && "lg:grid lg:grid-cols-[22rem_minmax(0,1fr)] lg:items-start lg:gap-6")}>
      {split && (
        <div className="hidden max-h-[calc(100dvh-6rem)] overflow-y-auto lg:block">
          <ConversationList activeId={id} />
        </div>
      )}
      <Thread key={id} id={id} />
    </div>
  );
}

function Thread({ id }: { id: string }) {
  const t = useT();
  const db = useDb();
  const { user, role } = useSession();
  const summary = getConversationSummaries(db, user.id).find((s) => s.conversation.id === id);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLLIElement>(null);

  const messages = db.messages
    .filter((m) => m.conversationId === id)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const unread = summary?.unread ?? 0;

  // Opening (or receiving into) the thread marks it as read.
  useEffect(() => {
    if (unread > 0) void markConversationRead(id, user.id);
  }, [unread, id, user.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "nearest" });
  }, [messages.length]);

  if (!summary) return <Unavailable backHref="/messages" title={t("messenger.notAvailable")} />;

  const conv = summary.conversation;
  const otherName = db.users.find((u) => u.id !== user.id && conv.participantIds.includes(u.id))?.name ?? "";

  async function send() {
    const text = draft.trim();
    if (!text || sending) return;
    setSending(true);
    setDraft("");
    try {
      await sendMessage(id, user.id, text);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="flex min-h-dvh min-w-0 flex-col lg:h-[calc(100dvh-5.5rem)] lg:min-h-0">
      <ScreenBar backHref="/messages">
        <div className="flex items-center gap-3">
          <ConversationAvatar summary={summary} size="md" />
          <div className="min-w-0">
            <h2 className="truncate leading-tight font-medium">{summary.title}</h2>
            <p className="truncate text-sm text-fg-muted">{summary.subtitle}</p>
          </div>
        </div>
      </ScreenBar>

      {conv.confidential && (
        <p className="-mx-4 flex items-start gap-2 bg-ink px-4 py-2.5 text-sm text-ink-fg md:-mx-6 md:px-6 lg:mx-0 lg:rounded-md lg:px-4">
          <Lock className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
          {role.key === "general_manager" ? t("messenger.privateGm", { name: otherName }) : t("messenger.private")}
        </p>
      )}

      <ol className="flex flex-1 flex-col justify-end gap-2 py-4 lg:block lg:min-h-0 lg:space-y-2 lg:overflow-y-auto" aria-label={summary.title}>
        {messages.length === 0 && <li className="py-10 text-center text-fg-muted">{t("messenger.empty")}</li>}
        {messages.map((m, i) => {
          const mine = m.senderId === user.id;
          const sender = db.users.find((u) => u.id === m.senderId);
          const showName = !mine && conv.kind === "team" && messages[i - 1]?.senderId !== m.senderId;
          const files = db.attachments.filter((a) => a.messageId === m.id);
          return (
            <li key={m.id} className={cn("flex flex-col", mine ? "items-end" : "items-start")}>
              {showName && <span className="mb-0.5 px-1 text-sm text-fg-muted">{sender?.name}</span>}
              <div
                className={cn(
                  "max-w-[85%] rounded-2xl px-4 py-2.5 break-words",
                  mine ? "rounded-br-sm bg-primary text-primary-fg" : "rounded-bl-sm bg-surface shadow-sm",
                )}
              >
                {m.body}
                {files.map((f) => (
                  <span key={f.id} className="mt-1 flex items-start gap-1.5 text-sm opacity-80">
                    <Paperclip className="mt-0.5 size-4 shrink-0" aria-hidden />
                    {t("messenger.attachment", { name: f.name })}
                  </span>
                ))}
                <span className={cn("mt-0.5 block text-right text-[11px]", mine ? "text-primary-fg/70" : "text-fg-subtle")}>
                  {formatTime(m.createdAt)}
                </span>
              </div>
            </li>
          );
        })}
        <li ref={bottomRef} aria-hidden />
      </ol>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
        className="sticky bottom-0 -mx-4 flex items-end gap-2 border-t border-border bg-canvas px-3 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] md:-mx-6 md:px-6 lg:static lg:mx-0 lg:px-0"
      >
        <textarea
          aria-label={t("messenger.placeholder")}
          placeholder={t("messenger.placeholder")}
          rows={1}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            // Desktop: Enter sends. Phones keep Enter as a new line.
            if (e.key === "Enter" && !e.shiftKey && window.matchMedia("(pointer: fine)").matches) {
              e.preventDefault();
              void send();
            }
          }}
          className="max-h-32 min-h-12 min-w-0 flex-1 resize-none rounded-3xl border border-border-strong bg-surface px-4 py-3 text-base"
        />
        <IconButton label={t("messenger.send")} variant="primary" type="submit" disabled={!draft.trim()} className="rounded-full">
          <SendHorizontal className="size-6" aria-hidden />
        </IconButton>
      </form>
    </div>
  );
}
