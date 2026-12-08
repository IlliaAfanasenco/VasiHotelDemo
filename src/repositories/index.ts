import { createMockRepository } from "./mock-repository";

/**
 * Repository registry — the only place services obtain data access from.
 * Swap `createMockRepository` for an API-backed factory to go to production.
 */
export const repositories = {
  organizations: createMockRepository("organizations", "org"),
  departments: createMockRepository("departments", "dep"),
  teams: createMockRepository("teams", "team"),
  roles: createMockRepository("roles", "role"),
  permissions: createMockRepository("permissions", "perm"),
  users: createMockRepository("users", "u"),
  locations: createMockRepository("locations", "loc"),
  rooms: createMockRepository("rooms", "room"),
  tasks: createMockRepository("tasks", "task"),
  reports: createMockRepository("reports", "rep"),
  checklists: createMockRepository("checklists", "chk"),
  requests: createMockRepository("requests", "req"),
  conversations: createMockRepository("conversations", "conv"),
  messages: createMockRepository("messages", "msg"),
  notifications: createMockRepository("notifications", "n"),
  attachments: createMockRepository("attachments", "att"),
  activityLogs: createMockRepository("activityLogs", "log"),
};

export type { Repository } from "./types";
