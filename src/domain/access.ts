import type {
  AccessScope,
  DemoDB,
  PermissionKey,
  Role,
  User,
} from "./models";

/**
 * Access SIMULATION for the demo. This is NOT a security mechanism: all data
 * lives in the browser. The same API (`can`, `scopeOf`, `isInScope`) is what a
 * real backend-enforced policy will replace in a later phase.
 */

export function getRole(db: DemoDB, user: User): Role {
  const role = db.roles.find((r) => r.id === user.roleId);
  if (!role) throw new Error(`Unknown role for user ${user.id}`);
  return role;
}

export function can(role: Role, permission: PermissionKey): boolean {
  return role.permissions.includes(permission);
}

export function scopeOf(role: Role): AccessScope {
  return role.scope;
}

/** Minimal shape of anything that belongs to an organizational unit. */
export interface Scoped {
  departmentId?: string;
  teamId?: string;
  /** user that owns / authored / is assigned the record */
  ownerIds?: Array<string | undefined>;
}

/** Is a record visible to this user according to the role scope? */
export function isInScope(user: User, role: Role, item: Scoped): boolean {
  switch (role.scope) {
    case "organization":
      return true;
    case "department":
      return !!user.departmentId && item.departmentId === user.departmentId;
    case "team":
      return !!user.teamId && item.teamId === user.teamId;
    case "self":
      return (item.ownerIds ?? []).includes(user.id);
  }
}

export function filterByScope<T>(
  items: T[],
  user: User,
  role: Role,
  toScoped: (item: T) => Scoped,
): T[] {
  return items.filter((item) => isInScope(user, role, toScoped(item)));
}
