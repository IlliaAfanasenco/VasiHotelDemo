import type { Role } from "@/domain/models";

/**
 * Two purpose-built interfaces share the same data and services:
 *  - "employee"   → phone-first task/communication app (self-scoped roles)
 *  - "management" → sidebar workspace on desktop, decision-first on phones
 */
export type Workspace = "employee" | "management";

export function workspaceFor(role: Role): Workspace {
  return role.scope === "self" ? "employee" : "management";
}
