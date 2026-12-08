import type { Conversation, DemoDB, Role, User } from "@/domain/models";
import { confidentialMessageSchema } from "@/domain/schemas";
import { repositories } from "@/repositories";

/**
 * Participants-only visibility. A confidential conversation lists exactly the
 * employee and the General Manager, so department managers never see it.
 */
export function getVisibleConversations(db: DemoDB, userId: string): Conversation[] {
  return db.conversations
    .filter((c) => c.participantIds.includes(userId))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function findGeneralManager(db: DemoDB) {
  const gmRole = db.roles.find((r) => r.key === "general_manager");
  return db.users.find((u) => u.roleId === gmRole?.id);
}

export async function sendConfidentialMessage(
  db: DemoDB,
  senderId: string,
  rawBody: string,
): Promise<void> {
  const { body } = confidentialMessageSchema.parse({ body: rawBody });
  const gm = findGeneralManager(db);
  const sender = db.users.find((u) => u.id === senderId);
  if (!gm || !sender) throw new Error("General Manager or sender not found");
  if (gm.id === sender.id) throw new Error("General Manager cannot contact themselves");

  const now = new Date().toISOString();
  let conversation = db.conversations.find(
    (c) =>
      c.confidential &&
      c.participantIds.length === 2 &&
      c.participantIds.includes(sender.id) &&
      c.participantIds.includes(gm.id),
  );
  if (!conversation) {
    conversation = await repositories.conversations.create({
      kind: "confidential",
      title: `Confidential: ${sender.name} → General Manager`,
      participantIds: [sender.id, gm.id],
      confidential: true,
      createdAt: now,
      lastReadAt: { [sender.id]: now },
    });
  }

  if (conversation.lastReadAt) {
    await repositories.conversations.update(conversation.id, {
      lastReadAt: { ...conversation.lastReadAt, [sender.id]: now },
    });
  }
  await repositories.messages.create({
    conversationId: conversation.id,
    senderId: sender.id,
    body,
    attachmentIds: [],
    createdAt: now,
  });
  await repositories.notifications.create({
    userId: gm.id,
    kind: "message",
    title: "New private message",
    body: "Open Messages to read it.",
    read: false,
    href: `/messages/${conversation.id}`,
    createdAt: now,
  });
  await repositories.activityLogs.create({
    actorId: sender.id,
    action: "message.confidential_sent",
    entityType: "conversation",
    entityId: conversation.id,
    // Deliberately no content or recipient detail beyond the fact of contact.
    summary: "Sent a confidential message",
    createdAt: now,
  });
}

/**
 * Activity history visible to a user. Entries about a conversation are shown
 * only to its participants, so confidential contact never leaks via history.
 */
export function getVisibleActivity(db: DemoDB, user: User, role: Role, taskIds: Set<string>) {
  return db.activityLogs
    .filter((log) => {
      if (log.entityType === "conversation") {
        const conv = db.conversations.find((c) => c.id === log.entityId);
        return !!conv && conv.participantIds.includes(user.id);
      }
      return role.scope === "organization" || log.actorId === user.id || taskIds.has(log.entityId);
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
