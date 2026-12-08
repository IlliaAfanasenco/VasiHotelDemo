"use client";

import { Check, CheckCircle2, MessageCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { AttachmentGallery } from "@/components/shared/attachment-view";
import { Restricted, ScreenBar, Unavailable } from "@/components/shared/screen";
import { Avatar, Badge, Button } from "@/components/ui";
import { useDb, useScopedData, useSession } from "@/hooks/use-demo";
import { useT } from "@/i18n/use-t";
import { formatDateTime } from "@/lib/format";
import { startDirectConversation } from "@/services/message-service";
import { markReportReviewed } from "@/services/report-service";
import { toast } from "@/stores/toast-store";

export function ReportDetailPage({ id }: { id: string }) {
  const t = useT();
  const router = useRouter();
  const db = useDb();
  const { user, can } = useSession();
  const { reports } = useScopedData();
  const report = reports.find((r) => r.id === id);

  if (!can("reports.view")) return <Restricted />;
  if (!report) return <Unavailable backHref="/reports" title={t("reports.notAvailable")} />;

  const author = db.users.find((u) => u.id === report.authorId);
  const reviewer = db.users.find((u) => u.id === report.reviewedById);
  const mine = report.authorId === user.id;
  const canReview = can("tasks.review") && !mine && !report.reviewedById;
  const attachments = db.attachments.filter((a) => a.reportId === report.id && a.dataUrl);

  return (
    <article className="mx-auto max-w-3xl pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
      <ScreenBar backHref="/reports">
        <Badge tone={report.kind === "incident" ? "danger" : "neutral"}>{t(`reports.kinds.${report.kind}`)}</Badge>
      </ScreenBar>
      <h1 className="mt-4 font-display text-[1.75rem] leading-tight">{report.title}</h1>
      <div className="mt-4 flex items-center gap-3">
        <Avatar name={author?.name ?? "?"} />
        <p className="min-w-0 leading-tight">
          <span className="block font-medium">{author?.name}</span>
          <span className="block text-sm text-fg-muted">
            {author?.title} · {formatDateTime(report.createdAt)}
          </span>
        </p>
      </div>
      <p className="mt-5 rounded-xl bg-surface p-5 text-lg shadow-sm">{report.summary}</p>
      {attachments.length > 0 && (
        <div className="mt-4">
          <AttachmentGallery items={attachments} />
        </div>
      )}
      {reviewer && (
        <p className="mt-4 flex items-center gap-2 text-success">
          <CheckCircle2 className="size-5" aria-hidden />
          {t("reports.readBy", { name: reviewer.name })}
        </p>
      )}
      {!mine && author && (
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          {canReview && (
            <Button
              size="lg"
              onClick={async () => {
                await markReportReviewed(report.id, user.id);
                toast.success(t("reports.markedRead"));
              }}
            >
              <Check className="size-5" aria-hidden />
              {t("reports.markRead")}
            </Button>
          )}
          <Button
            size="lg"
            variant="secondary"
            onClick={async () => router.push(`/messages/${await startDirectConversation(db, user.id, author.id)}`)}
          >
            <MessageCircle className="size-5" aria-hidden />
            {t("reports.reply", { name: author.name.split(" ")[0] })}
          </Button>
        </div>
      )}
    </article>
  );
}
