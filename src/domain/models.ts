/**
 * Core domain model for the VASI Management System.
 * Pure types — no framework or storage dependencies — so they can be shared
 * with a future API layer unchanged.
 */

export type ID = string;
export type ISODate = string;

export interface Entity {
  id: ID;
}

export interface Organization extends Entity {
  name: string;
  city: string;
  country: string;
  timezone: string;
  defaultLocale: string;
}

/** Departments and teams are data, never hard-coded UI. */
export type UnitStatus = "active" | "planned";

export interface Department extends Entity {
  organizationId: ID;
  name: string;
  slug: string;
  description: string;
  status: UnitStatus;
  managerId?: ID;
  order: number;
}

export interface Team extends Entity {
  departmentId: ID;
  name: string;
  slug: string;
  status: UnitStatus;
  leaderId?: ID;
}

export type RoleKey =
  | "general_manager"
  | "department_manager"
  | "team_leader"
  | "employee";

/** How far a role can see by default. */
export type AccessScope = "organization" | "department" | "team" | "self";

export type PermissionKey =
  | "dashboard.view"
  | "departments.view"
  | "employees.view"
  | "tasks.view"
  | "tasks.review"
  | "reports.view"
  | "checklists.view"
  | "rooms.view"
  | "maintenance.view"
  | "requests.view"
  | "requests.approve"
  | "issues.report"
  | "messages.view"
  | "notifications.view"
  | "confidential.send"
  | "confidential.read"
  | "roles.manage";

export interface Permission extends Entity {
  id: PermissionKey;
  label: string;
}

export interface Role extends Entity {
  key: RoleKey;
  name: string;
  description: string;
  scope: AccessScope;
  permissions: PermissionKey[];
}

export interface User extends Entity {
  name: string;
  email: string;
  title: string;
  roleId: ID;
  departmentId?: ID;
  teamId?: ID;
  status: "active" | "inactive";
}

export type LocationKind = "building" | "floor" | "area" | "outdoor";

export interface Location extends Entity {
  name: string;
  kind: LocationKind;
  parentId?: ID;
}

export type RoomStatus =
  | "clean"
  | "dirty"
  | "inspected"
  | "occupied"
  | "out_of_order";

export interface Room extends Entity {
  number: string;
  locationId: ID;
  type: "standard" | "deluxe" | "suite";
  status: RoomStatus;
}

export type TaskStatus =
  | "todo"
  | "in_progress"
  | "awaiting_review"
  | "needs_rework"
  | "blocked"
  | "done";
export type Priority = "low" | "medium" | "high" | "urgent";

export interface Task extends Entity {
  title: string;
  description: string;
  status: TaskStatus;
  priority: Priority;
  departmentId: ID;
  teamId: ID;
  assigneeId?: ID;
  createdById: ID;
  roomId?: ID;
  locationId?: ID;
  dueAt: ISODate;
  createdAt: ISODate;
  /** Concrete actions the assignee ticks off. */
  steps?: ChecklistItem[];
  /** Assignee comment added while working. */
  note?: string;
  /** Reviewer feedback when a task is returned for rework. */
  reviewNote?: string;
  startedAt?: ISODate;
  completedAt?: ISODate;
  reviewedById?: ID;
}

export interface Report extends Entity {
  title: string;
  kind: "shift" | "incident" | "inventory" | "daily";
  departmentId: ID;
  teamId?: ID;
  authorId: ID;
  summary: string;
  createdAt: ISODate;
  /** Set when a manager or team leader has read the report. */
  reviewedById?: ID;
}

export interface ChecklistItem {
  id: ID;
  label: string;
  done: boolean;
}

export interface Checklist extends Entity {
  title: string;
  departmentId: ID;
  teamId: ID;
  frequency: "daily" | "weekly" | "per_shift";
  items: ChecklistItem[];
}

export type RequestStatus = "open" | "approved" | "rejected" | "fulfilled";

export interface Request extends Entity {
  title: string;
  description: string;
  kind: "supply" | "maintenance" | "schedule" | "other";
  status: RequestStatus;
  requesterId: ID;
  departmentId: ID;
  createdAt: ISODate;
}

export type ConversationKind = "direct" | "team" | "confidential";

export interface Conversation extends Entity {
  kind: ConversationKind;
  title: string;
  participantIds: ID[];
  /** Confidential conversations are never visible to anyone outside participantIds. */
  confidential: boolean;
  createdAt: ISODate;
  /** Per-user read marker; messages newer than this are unread for that user. */
  lastReadAt?: Record<ID, ISODate>;
}

export interface Message extends Entity {
  conversationId: ID;
  senderId: ID;
  body: string;
  attachmentIds: ID[];
  createdAt: ISODate;
}

export type NotificationKind = "task" | "request" | "message" | "system";

export interface Notification extends Entity {
  userId: ID;
  kind: NotificationKind;
  title: string;
  body: string;
  read: boolean;
  href?: string;
  createdAt: ISODate;
}

export interface Attachment extends Entity {
  name: string;
  mimeType: string;
  sizeBytes: number;
  uploadedById: ID;
  messageId?: ID;
  taskId?: ID;
  requestId?: ID;
  reportId?: ID;
  /** Small local demo photo (downscaled JPEG data URL). Never uploaded anywhere. */
  dataUrl?: string;
  /** Video or voice note kept in this browser's IndexedDB (see lib/media-store). */
  mediaKey?: string;
}

export interface ActivityLog extends Entity {
  actorId: ID;
  action: string;
  entityType: string;
  entityId: ID;
  summary: string;
  createdAt: ISODate;
}

/** Every persisted collection in the demo database. */
export interface DemoDB {
  organizations: Organization[];
  departments: Department[];
  teams: Team[];
  roles: Role[];
  permissions: Permission[];
  users: User[];
  locations: Location[];
  rooms: Room[];
  tasks: Task[];
  reports: Report[];
  checklists: Checklist[];
  requests: Request[];
  conversations: Conversation[];
  messages: Message[];
  notifications: Notification[];
  attachments: Attachment[];
  activityLogs: ActivityLog[];
}

export type CollectionKey = keyof DemoDB;
export type EntityOf<K extends CollectionKey> = DemoDB[K][number];
