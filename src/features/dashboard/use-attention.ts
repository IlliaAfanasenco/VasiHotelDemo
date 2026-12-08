"use client";

import type { Request, Task } from "@/domain/models";
import { useScopedData, useSession } from "@/hooks/use-demo";
import { openRequestsNeedingDecision } from "@/services/request-service";
import { awaitingReview, isOverdue, sortByDue } from "@/services/task-service";

export interface Attention {
  stuck: Task[];
  review: Task[];
  requests: Request[];
  count: number;
}

export function useAttention(): Attention {
  const { user, can } = useSession();
  const { tasks, requests } = useScopedData();
  const stuck = sortByDue(tasks.filter((x) => x.status === "blocked" || isOverdue(x)));
  const review = can("tasks.review") ? awaitingReview(tasks) : [];
  const decide = can("requests.approve") ? openRequestsNeedingDecision(requests, user.id) : [];
  return { stuck, review, requests: decide, count: stuck.length + review.length + decide.length };
}
