import { alignToNow } from "@/lib/rebase-dates";
import type {
  DemoDB,
  Department,
  Permission,
  PermissionKey,
  Role,
  Room,
  RoomStatus,
  Team,
  User,
} from "@/domain/models";

/**
 * Fictional demo data for VASI Hotel. No real people or contact details.
 * `createSeedDb` returns a fresh object every call (used by Reset Demo Data).
 */

const ORG = "org-vasi";
const D = {
  hotel: "dep-hotel",
  restaurant: "dep-restaurant",
  amenities: "dep-amenities",
  maintenance: "dep-maintenance",
  parking: "dep-parking",
  future: "dep-future",
} as const;

const PERMISSIONS: Permission[] = [
  { id: "dashboard.view", label: "View dashboard" },
  { id: "departments.view", label: "View departments" },
  { id: "employees.view", label: "View employees" },
  { id: "tasks.view", label: "View tasks" },
  { id: "tasks.review", label: "Review and approve completed tasks" },
  { id: "reports.view", label: "View reports" },
  { id: "checklists.view", label: "View checklists" },
  { id: "rooms.view", label: "View rooms" },
  { id: "maintenance.view", label: "View maintenance" },
  { id: "requests.view", label: "View requests" },
  { id: "requests.approve", label: "Approve or decline requests" },
  { id: "issues.report", label: "Report problems with a photo" },
  { id: "messages.view", label: "View messages" },
  { id: "notifications.view", label: "View notifications" },
  { id: "confidential.send", label: "Contact General Manager confidentially" },
  { id: "confidential.read", label: "Read confidential messages" },
  { id: "roles.manage", label: "Manage roles and permissions" },
];

const ALL: PermissionKey[] = PERMISSIONS.map((p) => p.id);
const without = (...keys: PermissionKey[]) => ALL.filter((p) => !keys.includes(p));

const ROLES: Role[] = [
  {
    id: "role-gm",
    key: "general_manager",
    name: "General Manager",
    description: "Full enterprise overview.",
    scope: "organization",
    // The GM is the recipient of confidential messages, never the sender.
    permissions: without("confidential.send"),
  },
  {
    id: "role-dm",
    key: "department_manager",
    name: "Department Manager",
    description: "Oversees one department and its teams.",
    scope: "department",
    permissions: without("confidential.read", "roles.manage"),
  },
  {
    id: "role-tl",
    key: "team_leader",
    name: "Team Leader",
    description: "Leads a single team.",
    scope: "team",
    permissions: without("confidential.read", "roles.manage"),
  },
  {
    id: "role-emp",
    key: "employee",
    name: "Employee",
    description: "Works on assigned tasks and checklists.",
    scope: "self",
    permissions: [
      "dashboard.view",
      "tasks.view",
      "checklists.view",
      "rooms.view",
      "maintenance.view",
      "requests.view",
      "issues.report",
      // Self scope: employees only ever see the reports they wrote.
      "reports.view",
      "messages.view",
      "notifications.view",
      "confidential.send",
    ],
  },
];

const DEPARTMENTS: Department[] = [
  { id: D.hotel, organizationId: ORG, name: "Hotel", slug: "hotel", description: "Guest rooms, laundry and front desk.", status: "active", managerId: "u-dm-hotel", order: 1 },
  { id: D.restaurant, organizationId: ORG, name: "Restaurant", slug: "restaurant", description: "Kitchen, service, bar and stock.", status: "active", managerId: "u-dm-rest", order: 2 },
  { id: D.amenities, organizationId: ORG, name: "Amenities", slug: "amenities", description: "Beach, pool, gym and wellness.", status: "active", managerId: "u-dm-amen", order: 3 },
  { id: D.maintenance, organizationId: ORG, name: "General Maintenance", slug: "general-maintenance", description: "Technical upkeep across the property.", status: "active", managerId: "u-dm-maint", order: 4 },
  { id: D.parking, organizationId: ORG, name: "Parking", slug: "parking", description: "Guest and staff parking operations.", status: "active", managerId: "u-dm-park", order: 5 },
  { id: D.future, organizationId: ORG, name: "Future Teams", slug: "future-teams", description: "Reserved for upcoming departments.", status: "planned", order: 6 },
];

const TEAMS: Team[] = [
  { id: "team-hk", departmentId: D.hotel, name: "Housekeeping", slug: "housekeeping", status: "active", leaderId: "u-tl-hk" },
  { id: "team-laundry", departmentId: D.hotel, name: "Laundry", slug: "laundry", status: "active", leaderId: "u-tl-laundry" },
  { id: "team-reception", departmentId: D.hotel, name: "Reception", slug: "reception", status: "active", leaderId: "u-tl-rec" },
  { id: "team-kitchen", departmentId: D.restaurant, name: "Kitchen", slug: "kitchen", status: "active", leaderId: "u-tl-kitchen" },
  { id: "team-waiters", departmentId: D.restaurant, name: "Waiters", slug: "waiters", status: "active", leaderId: "u-tl-waiters" },
  { id: "team-bar", departmentId: D.restaurant, name: "Bar", slug: "bar", status: "active", leaderId: "u-tl-bar" },
  { id: "team-inventory", departmentId: D.restaurant, name: "Inventory", slug: "inventory", status: "active" },
  { id: "team-beach", departmentId: D.amenities, name: "Beach", slug: "beach", status: "active", leaderId: "u-tl-beach" },
  { id: "team-pool", departmentId: D.amenities, name: "Pool", slug: "pool", status: "active" },
  { id: "team-poolbar", departmentId: D.amenities, name: "Pool Bar", slug: "pool-bar", status: "active" },
  { id: "team-gym", departmentId: D.amenities, name: "Gym", slug: "gym", status: "active" },
  { id: "team-spa", departmentId: D.amenities, name: "SPA", slug: "spa", status: "planned" },
  { id: "team-technical", departmentId: D.maintenance, name: "Technical Services", slug: "technical-services", status: "active", leaderId: "u-tl-tech" },
  { id: "team-parking", departmentId: D.parking, name: "Parking Operations", slug: "parking-operations", status: "active" },
];

function user(
  id: string,
  name: string,
  title: string,
  roleId: string,
  departmentId?: string,
  teamId?: string,
): User {
  const handle = name.toLowerCase().replace(/[^a-z]+/g, ".");
  return { id, name, title, roleId, departmentId, teamId, email: `${handle}@vasi-demo.example`, status: "active" };
}

const USERS: User[] = [
  user("u-gm", "Elena Marku", "General Manager", "role-gm"),
  user("u-dm-hotel", "Mira Kola", "Hotel Manager", "role-dm", D.hotel),
  user("u-dm-rest", "Besnik Dedja", "Restaurant Manager", "role-dm", D.restaurant),
  user("u-dm-amen", "Anila Shehu", "Amenities Manager", "role-dm", D.amenities),
  user("u-dm-maint", "Gent Rama", "Maintenance Manager", "role-dm", D.maintenance),
  user("u-dm-park", "Ervin Gjoka", "Parking Manager", "role-dm", D.parking),
  user("u-tl-hk", "Sara Noli", "Housekeeping Team Leader", "role-tl", D.hotel, "team-hk"),
  user("u-tl-laundry", "Lorik Basha", "Laundry Team Leader", "role-tl", D.hotel, "team-laundry"),
  user("u-tl-rec", "Ina Zeka", "Reception Team Leader", "role-tl", D.hotel, "team-reception"),
  user("u-tl-kitchen", "Marko Pema", "Head Cook", "role-tl", D.restaurant, "team-kitchen"),
  user("u-tl-waiters", "Joni Cela", "Head Waiter", "role-tl", D.restaurant, "team-waiters"),
  user("u-tl-bar", "Klea Mema", "Head Bartender", "role-tl", D.restaurant, "team-bar"),
  user("u-tl-beach", "Redi Hysi", "Beach Team Leader", "role-tl", D.amenities, "team-beach"),
  user("u-tl-tech", "Altin Rrapi", "Lead Technician", "role-tl", D.maintenance, "team-technical"),
  user("u-emp-hk1", "Lena Bardhi", "Room Attendant", "role-emp", D.hotel, "team-hk"),
  user("u-emp-hk2", "Odeta Prifti", "Room Attendant", "role-emp", D.hotel, "team-hk"),
  user("u-emp-rec", "Fabio Toska", "Receptionist", "role-emp", D.hotel, "team-reception"),
  user("u-emp-kitchen", "Armand Duka", "Line Cook", "role-emp", D.restaurant, "team-kitchen"),
  user("u-emp-waiter", "Sonila Gega", "Waiter", "role-emp", D.restaurant, "team-waiters"),
  user("u-emp-bar", "Taulant Muka", "Bartender", "role-emp", D.restaurant, "team-bar"),
  user("u-emp-beach", "Valbona Cani", "Beach Attendant", "role-emp", D.amenities, "team-beach"),
  user("u-emp-tech", "Dorian Leka", "Technician", "role-emp", D.maintenance, "team-technical"),
];

const LOCATIONS = [
  { id: "loc-main", name: "Main Building", kind: "building" as const },
  { id: "loc-f1", name: "Floor 1", kind: "floor" as const, parentId: "loc-main" },
  { id: "loc-f2", name: "Floor 2", kind: "floor" as const, parentId: "loc-main" },
  { id: "loc-f3", name: "Floor 3", kind: "floor" as const, parentId: "loc-main" },
  { id: "loc-restaurant", name: "Restaurant Hall", kind: "area" as const, parentId: "loc-main" },
  { id: "loc-kitchen", name: "Main Kitchen", kind: "area" as const, parentId: "loc-main" },
  { id: "loc-pool", name: "Pool Deck", kind: "outdoor" as const },
  { id: "loc-beach", name: "Beach Front", kind: "outdoor" as const },
  { id: "loc-lot", name: "Guest Parking Lot", kind: "outdoor" as const },
];

const roomRows: Array<[string, string, Room["type"], RoomStatus]> = [
  ["101", "loc-f1", "standard", "clean"],
  ["102", "loc-f1", "standard", "dirty"],
  ["103", "loc-f1", "deluxe", "occupied"],
  ["104", "loc-f1", "standard", "inspected"],
  ["201", "loc-f2", "standard", "dirty"],
  ["202", "loc-f2", "deluxe", "clean"],
  ["203", "loc-f2", "deluxe", "out_of_order"],
  ["204", "loc-f2", "standard", "occupied"],
  ["301", "loc-f3", "suite", "inspected"],
  ["302", "loc-f3", "suite", "dirty"],
];
const hkSteps = (prefix: string) =>
  ["Remove used linen and towels", "Make the bed with fresh linen", "Clean the bathroom", "Dust and wipe surfaces", "Vacuum the floor", "Restock amenities and check the room"].map(
    (label, i) => ({ id: `${prefix}-s${i + 1}`, label, done: false }),
  );

const ROOMS: Room[] = roomRows.map(([number, locationId, type, status]) => ({
  id: `room-${number}`,
  number,
  locationId,
  type,
  status,
}));

/** structuredClone needs Safari 15.4+; fall back for older browsers. */
function deepClone<T>(value: T): T {
  return typeof structuredClone === "function"
    ? structuredClone(value)
    : (JSON.parse(JSON.stringify(value)) as T);
}

/** One group chat per team that has staff (Housekeeping has a hand-written one). */
function teamChats() {
  const conversations: DemoDB["conversations"] = [];
  const messages: DemoDB["messages"] = [];
  for (const team of TEAMS) {
    if (team.id === "team-hk") continue;
    const members = USERS.filter((u) => u.teamId === team.id).map((u) => u.id);
    if (members.length < 2) continue;
    const dept = DEPARTMENTS.find((d) => d.id === team.departmentId);
    const participantIds = Array.from(new Set([...members, ...(dept?.managerId ? [dept.managerId] : [])]));
    const id = `conv-team-${team.slug}`;
    conversations.push({ id, kind: "team", title: `${team.name} team`, participantIds, confidential: false, createdAt: "2026-11-22T08:00:00Z", lastReadAt: {} });
    messages.push({ id: `msg-team-${team.slug}`, conversationId: id, senderId: team.leaderId ?? members[0], body: `Welcome to the ${team.name} chat.`, attachmentIds: [], createdAt: "2026-12-03T09:00:00Z" });
  }
  return { conversations, messages };
}

export function createSeedDb(): DemoDB {
  const chats = teamChats();
  const db = createBaseDb();
  db.conversations.push(...chats.conversations);
  db.messages.push(...chats.messages);
  return alignToNow(db, SEED_NOW);
}

function createBaseDb(): DemoDB {
  return deepClone<DemoDB>({
    organizations: [
      { id: ORG, name: "VASI Hotel", city: "Vlorë", country: "Albania", timezone: "Europe/Tirane", defaultLocale: "en" },
    ],
    departments: DEPARTMENTS,
    teams: TEAMS,
    roles: ROLES,
    permissions: PERMISSIONS,
    users: USERS,
    locations: LOCATIONS,
    rooms: ROOMS,
    tasks: [
      { id: "task-1", title: "Clean room 102", description: "Full clean after check-out.", status: "todo", priority: "high", departmentId: D.hotel, teamId: "team-hk", assigneeId: "u-emp-hk1", createdById: "u-tl-hk", roomId: "room-102", dueAt: "2026-12-04T11:00:00Z", createdAt: "2026-12-04T07:30:00Z", steps: hkSteps("t1") },
      { id: "task-2", title: "Clean room 201", description: "Standard clean, replace linen.", status: "todo", priority: "medium", departmentId: D.hotel, teamId: "team-hk", assigneeId: "u-emp-hk2", createdById: "u-tl-hk", roomId: "room-201", dueAt: "2026-12-04T12:30:00Z", createdAt: "2026-12-04T07:35:00Z", steps: hkSteps("t2") },
      { id: "task-3", title: "Prepare suite 302 for VIP arrival", description: "Welcome amenities and inspection.", status: "todo", priority: "urgent", departmentId: D.hotel, teamId: "team-hk", assigneeId: "u-emp-hk1", createdById: "u-dm-hotel", roomId: "room-302", dueAt: "2026-12-04T14:00:00Z", createdAt: "2026-12-04T08:00:00Z", steps: hkSteps("t3") },
      { id: "task-4", title: "Collect and wash pool towels", description: "Two loads, deliver to pool deck.", status: "done", priority: "low", departmentId: D.hotel, teamId: "team-laundry", createdById: "u-tl-laundry", locationId: "loc-pool", dueAt: "2026-12-04T09:00:00Z", createdAt: "2026-12-03T18:00:00Z" },
      { id: "task-5", title: "Check walk-in fridge temperature", description: "Log readings twice per shift.", status: "in_progress", priority: "high", departmentId: D.restaurant, teamId: "team-kitchen", assigneeId: "u-emp-kitchen", createdById: "u-tl-kitchen", locationId: "loc-kitchen", dueAt: "2026-12-04T16:00:00Z", createdAt: "2026-12-04T06:45:00Z" },
      { id: "task-6", title: "Restock bar glassware", description: "Dinner service tonight.", status: "todo", priority: "medium", departmentId: D.restaurant, teamId: "team-bar", assigneeId: "u-emp-bar", createdById: "u-tl-bar", dueAt: "2026-12-04T17:00:00Z", createdAt: "2026-12-04T09:10:00Z" },
      { id: "task-7", title: "Repair air conditioning in room 203", description: "Unit not cooling; room out of order.", status: "blocked", priority: "urgent", departmentId: D.maintenance, teamId: "team-technical", assigneeId: "u-emp-tech", createdById: "u-tl-hk", roomId: "room-203", dueAt: "2026-12-05T10:00:00Z", createdAt: "2026-12-03T15:20:00Z" },
      { id: "task-9", title: "Stock the linen trolley", description: "Fresh sheets and towels for the morning round.", status: "done", priority: "low", departmentId: D.hotel, teamId: "team-hk", assigneeId: "u-emp-hk1", createdById: "u-tl-hk", locationId: "loc-f1", dueAt: "2026-12-04T07:45:00Z", createdAt: "2026-12-04T06:30:00Z" },
      { id: "task-10", title: "Restock minibars on floor 2", description: "Water, juice and snacks.", status: "todo", priority: "medium", departmentId: D.hotel, teamId: "team-hk", assigneeId: "u-emp-hk1", createdById: "u-tl-hk", locationId: "loc-f2", dueAt: "2026-12-04T15:30:00Z", createdAt: "2026-12-04T08:10:00Z" },
      { id: "task-11", title: "Prepare the welcome folder for the VIP guest", description: "Print the itinerary and place the keys.", status: "todo", priority: "high", departmentId: D.hotel, teamId: "team-reception", assigneeId: "u-emp-rec", createdById: "u-tl-rec", locationId: "loc-main", dueAt: "2026-12-04T13:00:00Z", createdAt: "2026-12-04T08:15:00Z" },
      { id: "task-12", title: "Set the tables for dinner service", description: "Forty covers, terrace side.", status: "todo", priority: "medium", departmentId: D.restaurant, teamId: "team-waiters", assigneeId: "u-emp-waiter", createdById: "u-tl-waiters", locationId: "loc-restaurant", dueAt: "2026-12-04T16:30:00Z", createdAt: "2026-12-04T09:00:00Z" },
      { id: "task-8", title: "Rake and set up beach loungers", description: "Morning setup before 10:00.", status: "done", priority: "low", departmentId: D.amenities, teamId: "team-beach", assigneeId: "u-emp-beach", createdById: "u-tl-beach", locationId: "loc-beach", dueAt: "2026-12-04T08:30:00Z", createdAt: "2026-12-04T06:00:00Z" },
      { id: "task-13", title: "Refresh the lobby and terrace seating", description: "Wipe tables, reset cushions and check the flowers.", status: "awaiting_review", priority: "medium", departmentId: D.hotel, teamId: "team-hk", assigneeId: "u-emp-hk2", createdById: "u-tl-hk", locationId: "loc-main", dueAt: "2026-12-04T10:00:00Z", createdAt: "2026-12-04T07:00:00Z", startedAt: "2026-12-04T08:30:00Z", completedAt: "2026-12-04T09:50:00Z", note: "One cushion has a stain, I replaced it with a spare.", steps: [{ id: "t13-s1", label: "Wipe all tables", done: true }, { id: "t13-s2", label: "Reset cushions", done: true }, { id: "t13-s3", label: "Check flowers and water", done: true }] },
      { id: "task-14", title: "Replace torn beach umbrella", description: "Row two, next to the stairs.", status: "todo", priority: "high", departmentId: D.amenities, teamId: "team-beach", assigneeId: "u-emp-beach", createdById: "u-dm-amen", locationId: "loc-beach", dueAt: "2026-12-03T16:00:00Z", createdAt: "2026-12-03T09:00:00Z" },
      { id: "task-15", title: "Update the arrivals list", description: "Add late check-ins and airport transfers.", status: "in_progress", priority: "medium", departmentId: D.hotel, teamId: "team-reception", assigneeId: "u-emp-rec", createdById: "u-dm-hotel", locationId: "loc-main", dueAt: "2026-12-04T09:30:00Z", createdAt: "2026-12-04T06:00:00Z", startedAt: "2026-12-04T08:00:00Z" },
    ],
    reports: [
      { id: "rep-1", title: "Housekeeping morning shift", kind: "shift", departmentId: D.hotel, teamId: "team-hk", authorId: "u-tl-hk", summary: "Eight rooms cleaned, two pending inspection.", createdAt: "2026-12-04T10:15:00Z" },
      { id: "rep-2", title: "Cold storage incident", kind: "incident", departmentId: D.restaurant, teamId: "team-kitchen", authorId: "u-tl-kitchen", summary: "Short temperature spike; resolved, no stock lost.", createdAt: "2026-12-03T20:40:00Z" },
      { id: "rep-4", title: "Beach opening report", kind: "daily", departmentId: D.amenities, teamId: "team-beach", authorId: "u-emp-beach", summary: "Loungers set up. One umbrella in row two is torn and needs replacing.", createdAt: "2026-12-04T08:45:00Z" },
      { id: "rep-3", title: "Daily operations summary", kind: "daily", departmentId: D.maintenance, teamId: "team-technical", authorId: "u-dm-maint", summary: "Five tickets closed, one awaiting parts.", createdAt: "2026-12-03T22:00:00Z" },
    ],
    checklists: [
      { id: "chk-1", title: "Room turnover", departmentId: D.hotel, teamId: "team-hk", frequency: "per_shift", items: [
        { id: "chk-1-a", label: "Strip and replace linen", done: true },
        { id: "chk-1-b", label: "Clean bathroom", done: true },
        { id: "chk-1-c", label: "Restock amenities", done: false },
        { id: "chk-1-d", label: "Final inspection", done: false },
      ] },
      { id: "chk-2", title: "Kitchen opening", departmentId: D.restaurant, teamId: "team-kitchen", frequency: "daily", items: [
        { id: "chk-2-a", label: "Check fridge temperatures", done: true },
        { id: "chk-2-b", label: "Sanitise work surfaces", done: false },
        { id: "chk-2-c", label: "Confirm deliveries", done: false },
      ] },
      { id: "chk-3", title: "Pool safety round", departmentId: D.amenities, teamId: "team-pool", frequency: "daily", items: [
        { id: "chk-3-a", label: "Test water chemistry", done: false },
        { id: "chk-3-b", label: "Inspect rescue equipment", done: false },
      ] },
    ],
    requests: [
      { id: "req-1", title: "Order extra bed linen", description: "Stock below minimum before weekend.", kind: "supply", status: "open", requesterId: "u-tl-hk", departmentId: D.hotel, createdAt: "2026-12-04T08:20:00Z" },
      { id: "req-2", title: "Swap shift on Saturday", description: "Personal appointment.", kind: "schedule", status: "open", requesterId: "u-emp-waiter", departmentId: D.restaurant, createdAt: "2026-12-03T17:00:00Z" },
      { id: "req-3", title: "Fix loose gym treadmill belt", description: "Reported by guests.", kind: "maintenance", status: "approved", requesterId: "u-dm-amen", departmentId: D.amenities, createdAt: "2026-12-02T12:00:00Z" },
      { id: "req-4", title: "New parking barrier remote", description: "Current remote battery failing.", kind: "supply", status: "fulfilled", requesterId: "u-dm-park", departmentId: D.parking, createdAt: "2026-12-01T09:00:00Z" },
    ],
    conversations: [
      { id: "conv-1", kind: "team", title: "Housekeeping team", participantIds: ["u-tl-hk", "u-emp-hk1", "u-emp-hk2", "u-dm-hotel"], confidential: false, createdAt: "2026-11-20T08:00:00Z", lastReadAt: { "u-emp-hk1": "2026-12-04T08:12:00Z", "u-tl-hk": "2026-12-04T09:30:00Z" } },
      { id: "conv-2", kind: "direct", title: "Direct: Mira & Elena", participantIds: ["u-dm-hotel", "u-gm"], confidential: false, createdAt: "2026-12-02T11:00:00Z", lastReadAt: { "u-gm": "2026-12-02T11:05:00Z" } },
      { id: "conv-4", kind: "direct", title: "Direct: Sara & Lena", participantIds: ["u-tl-hk", "u-emp-hk1"], confidential: false, createdAt: "2026-12-03T16:00:00Z", lastReadAt: { "u-tl-hk": "2026-12-03T16:10:00Z", "u-emp-hk1": "2026-12-04T07:00:00Z" } },
      { id: "conv-5", kind: "team", title: "Hotel leadership", participantIds: ["u-gm", "u-dm-hotel", "u-tl-hk", "u-tl-laundry", "u-tl-rec"], confidential: false, createdAt: "2026-11-25T09:00:00Z", lastReadAt: { "u-gm": "2026-12-04T09:00:00Z" } },
      { id: "conv-3", kind: "confidential", title: "Confidential: Lena Bardhi → General Manager", participantIds: ["u-emp-hk1", "u-gm"], confidential: true, createdAt: "2026-12-03T19:00:00Z" },
    ],
    messages: [
      { id: "msg-1", conversationId: "conv-1", senderId: "u-tl-hk", body: "Suite 302 needs to be ready by 14:00, please prioritise.", attachmentIds: [], createdAt: "2026-12-04T08:05:00Z" },
      { id: "msg-2", conversationId: "conv-1", senderId: "u-emp-hk1", body: "On it — finishing 102 first.", attachmentIds: [], createdAt: "2026-12-04T08:12:00Z" },
      { id: "msg-3", conversationId: "conv-2", senderId: "u-gm", body: "Please share the VIP arrival plan today.", attachmentIds: ["att-1"], createdAt: "2026-12-02T11:05:00Z" },
      { id: "msg-5", conversationId: "conv-1", senderId: "u-tl-hk", body: "Thank you! Please add a photo when suite 302 is ready.", attachmentIds: [], createdAt: "2026-12-04T09:30:00Z" },
      { id: "msg-6", conversationId: "conv-4", senderId: "u-tl-hk", body: "Good morning Lena. Start with room 102, then the VIP suite.", attachmentIds: [], createdAt: "2026-12-03T16:05:00Z" },
      { id: "msg-7", conversationId: "conv-4", senderId: "u-emp-hk1", body: "Understood, thank you.", attachmentIds: [], createdAt: "2026-12-03T16:10:00Z" },
      { id: "msg-8", conversationId: "conv-4", senderId: "u-tl-hk", body: "Remember to restock the minibars on floor 2 later today.", attachmentIds: [], createdAt: "2026-12-04T08:40:00Z" },
      { id: "msg-9", conversationId: "conv-5", senderId: "u-dm-hotel", body: "VIP arrival at 15:00. Rooms and reception folder must be ready by 14:00.", attachmentIds: [], createdAt: "2026-12-04T08:50:00Z" },
      { id: "msg-4", conversationId: "conv-3", senderId: "u-emp-hk1", body: "I would like to discuss my working schedule privately.", attachmentIds: [], createdAt: "2026-12-03T19:00:00Z" },
    ],
    notifications: [
      { id: "n-1", userId: "u-emp-hk1", kind: "task", title: "New task assigned", body: "Prepare suite 302 for VIP arrival.", read: false, href: "/tasks", createdAt: "2026-12-04T08:00:00Z" },
      { id: "n-2", userId: "u-emp-hk1", kind: "message", title: "Message from Sara Noli", body: "Suite 302 needs to be ready by 14:00.", read: false, href: "/messages", createdAt: "2026-12-04T08:05:00Z" },
      { id: "n-3", userId: "u-tl-hk", kind: "request", title: "Request awaiting review", body: "Order extra bed linen.", read: false, href: "/requests", createdAt: "2026-12-04T08:20:00Z" },
      { id: "n-4", userId: "u-dm-hotel", kind: "system", title: "Daily report ready", body: "Housekeeping morning shift report submitted.", read: false, href: "/reports", createdAt: "2026-12-04T10:15:00Z" },
      { id: "n-5", userId: "u-dm-hotel", kind: "task", title: "Urgent task created", body: "Suite 302 preparation is due at 14:00.", read: true, href: "/tasks", createdAt: "2026-12-04T08:00:00Z" },
      { id: "n-6", userId: "u-gm", kind: "message", title: "New private message", body: "Open Messages to read it.", read: false, href: "/messages", createdAt: "2026-12-03T19:00:00Z" },
      { id: "n-7", userId: "u-gm", kind: "system", title: "Incident reported", body: "Cold storage incident in Kitchen.", read: false, href: "/reports", createdAt: "2026-12-03T20:40:00Z" },
      { id: "n-8", userId: "u-tl-tech", kind: "task", title: "Task blocked", body: "Repair of room 203 A/C is waiting for parts.", read: false, href: "/maintenance", createdAt: "2026-12-03T15:30:00Z" },
    ],
    attachments: [
      { id: "att-1", name: "vip-arrival-plan.pdf", mimeType: "application/pdf", sizeBytes: 182_000, uploadedById: "u-gm", messageId: "msg-3" },
      { id: "att-2", name: "room-203-photo.jpg", mimeType: "image/jpeg", sizeBytes: 640_000, uploadedById: "u-tl-hk", taskId: "task-7" },
    ],
    activityLogs: [
      { id: "log-1", actorId: "u-tl-hk", action: "task.created", entityType: "task", entityId: "task-1", summary: "Created task “Clean room 102”", createdAt: "2026-12-04T07:30:00Z" },
      { id: "log-2", actorId: "u-dm-hotel", action: "task.created", entityType: "task", entityId: "task-3", summary: "Created urgent task “Prepare suite 302 for VIP arrival”", createdAt: "2026-12-04T08:00:00Z" },
      { id: "log-3", actorId: "u-emp-beach", action: "task.completed", entityType: "task", entityId: "task-8", summary: "Completed “Rake and set up beach loungers”", createdAt: "2026-12-04T08:20:00Z" },
      { id: "log-4", actorId: "u-tl-hk", action: "report.submitted", entityType: "report", entityId: "rep-1", summary: "Submitted report “Housekeeping morning shift”", createdAt: "2026-12-04T10:15:00Z" },
      { id: "log-5", actorId: "u-tl-kitchen", action: "report.submitted", entityType: "report", entityId: "rep-2", summary: "Submitted incident report “Cold storage incident”", createdAt: "2026-12-03T20:40:00Z" },
      { id: "log-6", actorId: "u-dm-park", action: "request.fulfilled", entityType: "request", entityId: "req-4", summary: "Request “New parking barrier remote” fulfilled", createdAt: "2026-12-02T15:00:00Z" },
    ],
  });
}

export const DEFAULT_USER_ID = "u-gm";

/** The moment the seed is written for; timestamps are moved to the real "now". */
export const SEED_NOW = "2026-12-04T10:30:00Z";
