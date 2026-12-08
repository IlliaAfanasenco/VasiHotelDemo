import type { DemoDB, Request, RequestStatus, User } from "@/domain/models";
import { repositories } from "@/repositories";

export function openRequestsNeedingDecision(requests: Request[], userId: string): Request[] {
  return requests.filter((r) => r.status === "open" && r.requesterId !== userId);
}

async function notify(userId: string | undefined, title: string, body: string) {
  if (!userId) return;
  await repositories.notifications.create({
    userId,
    kind: "request",
    title,
    body,
    read: false,
    href: "/requests",
    createdAt: new Date().toISOString(),
  });
}

export async function decideRequest(
  requestId: string,
  decision: Extract<RequestStatus, "approved" | "rejected">,
  actorId: string,
): Promise<void> {
  const request = await repositories.requests.get(requestId);
  if (!request || request.status !== "open") return;
  await repositories.requests.update(requestId, { status: decision });
  await repositories.activityLogs.create({
    actorId,
    action: `request.${decision}`,
    entityType: "request",
    entityId: requestId,
    summary: `${decision === "approved" ? "Approved" : "Declined"} request “${request.title}”`,
    createdAt: new Date().toISOString(),
  });
  await notify(
    request.requesterId,
    decision === "approved" ? "Request approved" : "Request declined",
    `“${request.title}”`,
  );
}

export interface NewRequestInput {
  kind: Request["kind"];
  title: string;
  description?: string;
  /** Department that handles the request; defaults to the requester's own. */
  departmentId?: string;
  photo?: { name: string; dataUrl: string };
}

export async function fulfilRequest(requestId: string, actorId: string): Promise<void> {
  const request = await repositories.requests.get(requestId);
  if (!request || request.status !== "approved") return;
  await repositories.requests.update(requestId, { status: "fulfilled" });
  await repositories.activityLogs.create({
    actorId,
    action: "request.fulfilled",
    entityType: "request",
    entityId: requestId,
    summary: `Completed request “${request.title}”`,
    createdAt: new Date().toISOString(),
  });
  await notify(request.requesterId, "Request completed", `“${request.title}”`);
}

export async function createRequest(db: DemoDB, requester: User, input: NewRequestInput): Promise<Request> {
  const departmentId = input.departmentId ?? requester.departmentId ?? db.departments[0].id;
  const now = new Date().toISOString();
  const created = await repositories.requests.create({
    title: input.title,
    description: input.description?.trim() ?? "",
    kind: input.kind,
    status: "open",
    requesterId: requester.id,
    departmentId,
    createdAt: now,
  });
  if (input.photo) {
    await repositories.attachments.create({
      name: input.photo.name,
      mimeType: "image/jpeg",
      sizeBytes: Math.round(input.photo.dataUrl.length * 0.75),
      uploadedById: requester.id,
      requestId: created.id,
      dataUrl: input.photo.dataUrl,
    });
  }
  const managerId = db.departments.find((d) => d.id === departmentId)?.managerId;
  const leaderId = db.teams.find((t) => t.id === requester.teamId)?.leaderId;
  for (const recipient of new Set([managerId, leaderId])) {
    if (recipient && recipient !== requester.id) {
      await notify(recipient, "New request", `${requester.name}: ${input.title}`);
    }
  }
  await repositories.activityLogs.create({
    actorId: requester.id,
    action: "request.created",
    entityType: "request",
    entityId: created.id,
    summary: `Sent request “${input.title}”`,
    createdAt: now,
  });
  return created;
}
