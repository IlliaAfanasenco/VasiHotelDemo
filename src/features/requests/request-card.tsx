"use client";

import { Badge, Button, statusTone } from "@/components/ui";
import type { Request } from "@/domain/models";
import { useDb, useSession } from "@/hooks/use-demo";
import { useT } from "@/i18n/use-t";
import { formatRelative } from "@/lib/format";
import { decideRequest, fulfilRequest } from "@/services/request-service";
import { toast } from "@/stores/toast-store";

export function RequestCard({ request, showRequester = true }: { request: Request; showRequester?: boolean }) {
  const t = useT();
  const db = useDb();
  const { user, can } = useSession();
  const requester = db.users.find((u) => u.id === request.requesterId);
  const photo = db.attachments.find((a) => a.requestId === request.id && a.dataUrl);
  const approver = can("requests.approve");
  const canDecide = approver && request.status === "open" && request.requesterId !== user.id;
  const canFulfil = approver && request.status === "approved";

  async function decide(decision: "approved" | "rejected") {
    await decideRequest(request.id, decision, user.id);
    toast.success(decision === "approved" ? t("requestsPage.approvedToast") : t("requestsPage.declinedToast"));
  }

  return (
    <article className="rounded-xl bg-surface p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-medium">{request.title}</h3>
          <p className="text-sm text-fg-muted">
            {showRequester && requester ? `${t("requestsPage.from", { name: requester.name })} · ` : ""}
            {formatRelative(request.createdAt)}
          </p>
        </div>
        <Badge tone={statusTone(request.status)}>{t(`requestStatus.${request.status}`)}</Badge>
      </div>
      {request.description && <p className="mt-2">{request.description}</p>}
      {photo && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo.dataUrl} alt={photo.name} className="mt-3 h-44 w-full rounded-lg object-cover" />
      )}
      {canDecide && (
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Button variant="secondary" onClick={() => decide("rejected")}>
            {t("requestsPage.decline")}
          </Button>
          <Button onClick={() => decide("approved")}>{t("requestsPage.approve")}</Button>
        </div>
      )}
      {canFulfil && (
        <Button
          variant="secondary"
          className="mt-4 w-full"
          onClick={async () => {
            await fulfilRequest(request.id, user.id);
            toast.success(t("requestsPage.fulfilledToast"));
          }}
        >
          {t("requestsPage.fulfil")}
        </Button>
      )}
    </article>
  );
}
