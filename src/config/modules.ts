import {
  Building2,
  CheckSquare,
  ClipboardCheck,
  FileText,
  Inbox,
  LayoutDashboard,
  MessageSquare,
  Bell,
  Users,
  BedDouble,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import type { PermissionKey } from "@/domain/models";
import { messages } from "@/i18n";

export type ModuleId = keyof typeof messages.modules;

export interface ModuleConfig {
  id: ModuleId;
  href: string;
  icon: LucideIcon;
  /** Permission required to see the module in navigation and open it. */
  permission: PermissionKey;
  /** Shown in the mobile bottom bar (the rest go to the "More" drawer). */
  mobilePrimary: boolean;
}

/** Single source of truth for navigation and route guarding. */
export const MODULES: ModuleConfig[] = [
  { id: "dashboard", href: "/", icon: LayoutDashboard, permission: "dashboard.view", mobilePrimary: true },
  { id: "tasks", href: "/tasks", icon: CheckSquare, permission: "tasks.view", mobilePrimary: true },
  { id: "requests", href: "/requests", icon: Inbox, permission: "requests.view", mobilePrimary: true },
  { id: "messages", href: "/messages", icon: MessageSquare, permission: "messages.view", mobilePrimary: true },
  { id: "departments", href: "/departments", icon: Building2, permission: "departments.view", mobilePrimary: false },
  { id: "employees", href: "/employees", icon: Users, permission: "employees.view", mobilePrimary: false },
  { id: "reports", href: "/reports", icon: FileText, permission: "reports.view", mobilePrimary: false },
  { id: "checklists", href: "/checklists", icon: ClipboardCheck, permission: "checklists.view", mobilePrimary: false },
  { id: "rooms", href: "/rooms", icon: BedDouble, permission: "rooms.view", mobilePrimary: false },
  { id: "maintenance", href: "/maintenance", icon: Wrench, permission: "maintenance.view", mobilePrimary: false },
  { id: "notifications", href: "/notifications", icon: Bell, permission: "notifications.view", mobilePrimary: false },
];

export function getModule(id: ModuleId): ModuleConfig {
  const found = MODULES.find((m) => m.id === id);
  if (!found) throw new Error(`Unknown module ${id}`);
  return found;
}

export function isActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}
