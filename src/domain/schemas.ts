import { z } from "zod";

/**
 * Runtime validation. Used to (a) sanity-check data restored from LocalStorage
 * and (b) validate user input in forms. Entity shape is checked loosely on
 * purpose: persisted-state versioning handles real migrations.
 */
const collection = z.array(z.object({ id: z.string() }).passthrough());

export const persistedDbSchema = z.object({
  organizations: collection,
  departments: collection,
  teams: collection,
  roles: collection,
  permissions: collection,
  users: collection,
  locations: collection,
  rooms: collection,
  tasks: collection,
  reports: collection,
  checklists: collection,
  requests: collection,
  conversations: collection,
  messages: collection,
  notifications: collection,
  attachments: collection,
  activityLogs: collection,
});

export const confidentialMessageSchema = z.object({
  body: z
    .string()
    .trim()
    .min(10, "Please write at least 10 characters.")
    .max(2000, "Please keep the message under 2000 characters."),
});

export type ConfidentialMessageInput = z.infer<typeof confidentialMessageSchema>;

export const newTaskSchema = z.object({
  title: z.string().trim().min(3, "Give the task a short name.").max(80, "Keep the name under 80 characters."),
  teamId: z.string().min(1, "Choose a team."),
  dueAt: z.string().min(1, "Choose a date and time."),
});

export const newReportSchema = z.object({
  summary: z.string().trim().min(5, "Write a few words about what happened.").max(1000, "Keep it under 1000 characters."),
});
