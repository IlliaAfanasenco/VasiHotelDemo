"use client";

import { useMemo } from "react";
import { can, getRole } from "@/domain/access";
import type { PermissionKey } from "@/domain/models";
import { getScopedData } from "@/services/scope-service";
import { useDemoStore } from "@/stores/demo-store";

/** True once the demo state is initialised (restored or freshly seeded). */
export function useDemoReady(): boolean {
  return useDemoStore((s) => s.status === "ready");
}

export function useDb() {
  return useDemoStore((s) => s.db);
}

export function useCurrentUser() {
  const db = useDemoStore((s) => s.db);
  const id = useDemoStore((s) => s.currentUserId);
  const user = db.users.find((u) => u.id === id) ?? db.users[0];
  return user;
}

/** Current user, their role and derived helpers. */
export function useSession() {
  const db = useDb();
  const user = useCurrentUser();
  return useMemo(() => {
    const role = getRole(db, user);
    const department = db.departments.find((d) => d.id === user.departmentId);
    const team = db.teams.find((t) => t.id === user.teamId);
    return {
      user,
      role,
      department,
      team,
      can: (permission: PermissionKey) => can(role, permission),
    };
  }, [db, user]);
}

export function useScopedData() {
  const db = useDb();
  const user = useCurrentUser();
  return useMemo(() => getScopedData(db, user), [db, user]);
}
