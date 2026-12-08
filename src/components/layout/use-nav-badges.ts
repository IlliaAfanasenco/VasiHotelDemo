"use client";

import type { ModuleId } from "@/config/modules";
import { useDb, useScopedData, useSession } from "@/hooks/use-demo";
import { totalUnreadMessages } from "@/services/message-service";
import { openRequestsNeedingDecision } from "@/services/request-service";
import { awaitingReview } from "@/services/task-service";

/** Counts of things waiting for the current person, per navigation entry. */
export function useNavBadges(): Partial<Record<ModuleId, number>> {
  const db = useDb();
  const { can, user } = useSession();
  const data = useScopedData();
  return {
    tasks: can("tasks.review") ? awaitingReview(data.tasks).length : 0,
    requests: can("requests.approve") ? openRequestsNeedingDecision(data.requests, user.id).length : 0,
    messages: totalUnreadMessages(db, user.id),
    notifications: data.notifications.filter((n) => !n.read).length,
  };
}
