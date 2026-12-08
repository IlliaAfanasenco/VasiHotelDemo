import type { Conversation, DemoDB, Message, User } from "@/domain/models";
import { repositories } from "@/repositories";

export interface ConversationSummary {
  conversation: Conversation;
  /** Name shown to this viewer (a direct chat shows the other person). */
  title: string;
  subtitle: string;
  last?: Message;
  lastSenderName?: string;
  unread: number;
  /** For direct chats: the other participant (used for the avatar). */
  other?: User;
}

export function unreadCount(conversation: Conversation, messages: Message[], userId: string): number {
  const readAt = conversation.lastReadAt?.[userId] ?? "";
  return messages.filter(
    (m) => m.conversationId === conversation.id && m.senderId !== userId && m.createdAt > readAt,
  ).length;
}

export function conversationTitle(db: DemoDB, c: Conversation, viewerId: string): string {
  const other = db.users.find((u) => u.id !== viewerId && c.participantIds.includes(u.id));
  if (c.confidential) {
    const viewerIsGm = db.users.find((u) => u.id === viewerId)?.roleId === "role-gm";
    return viewerIsGm && other ? `${other.name} · Private` : "General Manager · Private";
  }
  if (c.kind === "direct") return other?.name ?? c.title;
  return c.title;
}

/** Conversations the user takes part in, newest activity first. */
export function getConversationSummaries(db: DemoDB, userId: string): ConversationSummary[] {
  return db.conversations
    .filter((c) => c.participantIds.includes(userId))
    .map((conversation) => {
      const msgs = db.messages
        .filter((m) => m.conversationId === conversation.id)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
      const last = msgs[msgs.length - 1];
      const other =
        conversation.kind === "team"
          ? undefined
          : db.users.find((u) => u.id !== userId && conversation.participantIds.includes(u.id));
      return {
        conversation,
        title: conversationTitle(db, conversation, userId),
        subtitle:
          conversation.kind === "team"
            ? `${conversation.participantIds.length} people`
            : (other?.title ?? ""),
        last,
        lastSenderName: db.users.find((u) => u.id === last?.senderId)?.name,
        unread: unreadCount(conversation, db.messages, userId),
        other,
      };
    })
    .sort((a, b) => (b.last?.createdAt ?? b.conversation.createdAt).localeCompare(a.last?.createdAt ?? a.conversation.createdAt));
}

export function totalUnreadMessages(db: DemoDB, userId: string): number {
  return getConversationSummaries(db, userId).reduce((sum, s) => sum + s.unread, 0);
}

export async function markConversationRead(conversationId: string, userId: string): Promise<void> {
  const conv = await repositories.conversations.get(conversationId);
  if (!conv || !conv.participantIds.includes(userId)) return;
  await repositories.conversations.update(conversationId, {
    lastReadAt: { ...conv.lastReadAt, [userId]: new Date().toISOString() },
  });
}

export async function sendMessage(conversationId: string, senderId: string, rawBody: string): Promise<void> {
  const body = rawBody.trim();
  if (!body) return;
  const conv = await repositories.conversations.get(conversationId);
  if (!conv || !conv.participantIds.includes(senderId)) throw new Error("Not a participant");
  const sender = await repositories.users.get(senderId);
  const now = new Date().toISOString();

  await repositories.messages.create({ conversationId, senderId, body, attachmentIds: [], createdAt: now });
  await repositories.conversations.update(conversationId, {
    lastReadAt: { ...conv.lastReadAt, [senderId]: now },
  });
  await Promise.all(
    conv.participantIds
      .filter((id) => id !== senderId)
      .map((userId) =>
        repositories.notifications.create({
          userId,
          kind: "message",
          // Confidential messages never put names or text into notifications.
          title: conv.confidential ? "New private message" : `New message from ${sender?.name ?? "a colleague"}`,
          body: conv.confidential ? "Open Messages to read it." : body.slice(0, 80),
          read: false,
          href: `/messages/${conversationId}`,
          createdAt: now,
        }),
      ),
  );
}

/** Finds or creates a one-to-one chat. */
export async function startDirectConversation(db: DemoDB, userId: string, otherId: string): Promise<string> {
  const existing = db.conversations.find(
    (c) =>
      c.kind === "direct" &&
      !c.confidential &&
      c.participantIds.length === 2 &&
      c.participantIds.includes(userId) &&
      c.participantIds.includes(otherId),
  );
  if (existing) return existing.id;
  const other = db.users.find((u) => u.id === otherId);
  const me = db.users.find((u) => u.id === userId);
  const created = await repositories.conversations.create({
    kind: "direct",
    title: `Direct: ${me?.name} & ${other?.name}`,
    participantIds: [userId, otherId],
    confidential: false,
    createdAt: new Date().toISOString(),
    lastReadAt: {},
  });
  return created.id;
}

/** People a user may start a chat with: same department plus leadership. */
export function getContactableUsers(db: DemoDB, user: User): User[] {
  const roleOf = (u: User) => db.roles.find((r) => r.id === u.roleId)?.key;
  return db.users.filter((u) => {
    if (u.id === user.id) return false;
    if (roleOf(user) === "general_manager" || roleOf(user) === "department_manager") return true;
    return u.departmentId === user.departmentId || roleOf(u) === "general_manager";
  });
}
