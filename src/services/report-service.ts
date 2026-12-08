import type { Report, User } from "@/domain/models";
import { newReportSchema } from "@/domain/schemas";
import { repositories } from "@/repositories";

export interface NewReportInput {
  kind: Report["kind"];
  title: string;
  summary: string;
  photo?: { name: string; dataUrl: string };
}

export function sortByNewest(reports: Report[]): Report[] {
  return [...reports].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Sends a report to the author's team leader and department manager. */
export async function createReport(author: User, input: NewReportInput): Promise<Report> {
  const { summary } = newReportSchema.parse(input);
  const departments = await repositories.departments.list();
  const departmentId = author.departmentId ?? departments[0].id;
  const now = new Date().toISOString();
  const report = await repositories.reports.create({
    kind: input.kind,
    title: input.title,
    summary,
    departmentId,
    teamId: author.teamId,
    authorId: author.id,
    createdAt: now,
  });
  if (input.photo) {
    await repositories.attachments.create({
      name: input.photo.name,
      mimeType: "image/jpeg",
      sizeBytes: Math.round(input.photo.dataUrl.length * 0.75),
      uploadedById: author.id,
      reportId: report.id,
      dataUrl: input.photo.dataUrl,
    });
  }
  const team = author.teamId ? await repositories.teams.get(author.teamId) : undefined;
  const managerId = departments.find((d) => d.id === departmentId)?.managerId;
  for (const userId of new Set([team?.leaderId, managerId])) {
    if (!userId || userId === author.id) continue;
    await repositories.notifications.create({
      userId,
      kind: "system",
      title: "New report",
      body: `${author.name}: ${input.title}`,
      read: false,
      href: `/reports/${report.id}`,
      createdAt: now,
    });
  }
  await repositories.activityLogs.create({
    actorId: author.id,
    action: "report.submitted",
    entityType: "report",
    entityId: report.id,
    summary: `Submitted report “${input.title}”`,
    createdAt: now,
  });
  return report;
}

export async function markReportReviewed(reportId: string, reviewerId: string): Promise<void> {
  const report = await repositories.reports.get(reportId);
  if (!report || report.reviewedById) return;
  await repositories.reports.update(reportId, { reviewedById: reviewerId });
  if (report.authorId !== reviewerId) {
    await repositories.notifications.create({
      userId: report.authorId,
      kind: "system",
      title: "Your report was read",
      body: report.title,
      read: false,
      href: `/reports/${report.id}`,
      createdAt: new Date().toISOString(),
    });
  }
}
