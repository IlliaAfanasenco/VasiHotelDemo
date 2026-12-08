import { filterByScope, getRole } from "@/domain/access";
import type { DemoDB, Department, Role, Team, User } from "@/domain/models";

/**
 * Read-side selector: everything the given user may see according to the
 * simulated role scope. Pure function of (db, user) — easy to unit test and
 * to replace with server-side filtering later.
 */
export function getScopedData(db: DemoDB, user: User) {
  const role: Role = getRole(db, user);
  const teamOf = (userId: string) => db.users.find((u) => u.id === userId)?.teamId;

  const tasks = filterByScope(db.tasks, user, role, (t) => ({
    departmentId: t.departmentId,
    teamId: t.teamId,
    ownerIds: [t.assigneeId],
  }));
  const reports = filterByScope(db.reports, user, role, (r) => ({
    departmentId: r.departmentId,
    teamId: r.teamId ?? teamOf(r.authorId),
    ownerIds: [r.authorId],
  }));
  const checklists = filterByScope(db.checklists, user, role, (c) => ({
    departmentId: c.departmentId,
    teamId: c.teamId,
    // Employees work from their own team's checklists.
    ownerIds: c.teamId === user.teamId ? [user.id] : [],
  }));
  const requests = filterByScope(db.requests, user, role, (r) => ({
    departmentId: r.departmentId,
    teamId: teamOf(r.requesterId),
    ownerIds: [r.requesterId],
  }));
  const employees = filterByScope(db.users, user, role, (u) => ({
    departmentId: u.departmentId,
    teamId: u.teamId,
    ownerIds: [u.id],
  }));

  const departments: Department[] =
    role.scope === "organization"
      ? db.departments
      : db.departments.filter((d) => d.id === user.departmentId);
  const teams: Team[] = db.teams.filter((t) =>
    departments.some((d) => d.id === t.departmentId),
  );

  return {
    role,
    tasks,
    reports,
    checklists,
    requests,
    employees,
    departments,
    teams,
    rooms: db.rooms,
    maintenanceTasks: tasks.filter((t) => t.departmentId === "dep-maintenance"),
    notifications: db.notifications.filter((n) => n.userId === user.id),
    conversations: db.conversations.filter((c) => c.participantIds.includes(user.id)),
  };
}

export type ScopedData = ReturnType<typeof getScopedData>;
