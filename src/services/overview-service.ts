import type { Request, Task, User } from "@/domain/models";
import { isOpen, isOverdue, sortByDue } from "./task-service";

/** Read-only summaries that help a manager decide where to look first. */

export interface WorkSummary {
  active: number;
  review: number;
  overdue: number;
  done: number;
  total: number;
  blocked: number;
  problems: number;
}

/** Open problem reports (maintenance requests nobody has finished yet). */
export function openProblems(requests: Request[]): Request[] {
  return requests.filter((r) => r.kind === "maintenance" && (r.status === "open" || r.status === "approved"));
}

export function summarizeWork(tasks: Task[], requests: Request[] = []): WorkSummary {
  return {
    active: tasks.filter(isOpen).length,
    review: tasks.filter((t) => t.status === "awaiting_review").length,
    overdue: tasks.filter((t) => isOverdue(t)).length,
    done: tasks.filter((t) => t.status === "done").length,
    total: tasks.length,
    blocked: tasks.filter((t) => t.status === "blocked").length,
    problems: openProblems(requests).length,
  };
}

export type Health = "attention" | "busy" | "good";

export function healthOf(s: WorkSummary): Health {
  if (s.overdue > 0 || s.blocked > 0) return "attention";
  if (s.review > 0 || s.problems > 0) return "busy";
  return "good";
}

export type Presence = "needs_help" | "working" | "waiting" | "assigned" | "free";
const PRESENCE_ORDER: Presence[] = ["needs_help", "working", "assigned", "waiting", "free"];

export interface PersonStatus {
  user: User;
  presence: Presence;
  task?: Task;
}

/** What each person is doing right now, derived from their tasks. */
export function teamStatus(people: User[], tasks: Task[]): PersonStatus[] {
  return people
    .map((user): PersonStatus => {
      const mine = sortByDue(tasks.filter((t) => t.assigneeId === user.id));
      const help = mine.find((t) => t.status === "blocked" || isOverdue(t));
      if (help) return { user, presence: "needs_help", task: help };
      const working = mine.find((t) => t.status === "in_progress" || t.status === "needs_rework");
      if (working) return { user, presence: "working", task: working };
      const assigned = mine.find((t) => t.status === "todo");
      if (assigned) return { user, presence: "assigned", task: assigned };
      const waiting = mine.find((t) => t.status === "awaiting_review");
      if (waiting) return { user, presence: "waiting", task: waiting };
      return { user, presence: "free" };
    })
    .sort((a, b) => PRESENCE_ORDER.indexOf(a.presence) - PRESENCE_ORDER.indexOf(b.presence));
}
