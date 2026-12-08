import type { DemoDB } from "@/domain/models";

/**
 * Keeps the demo "alive": seed and saved timestamps follow the real calendar,
 * so today's tasks are today's tasks whenever the demo is opened.
 */

const ISO = /^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/;
const DAY = 86_400_000;
const QUARTER = 900_000;

export function dayKey(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function mapDates<T>(value: T, fn: (time: number, key: string) => number): T {
  const walk = (node: unknown, key: string): unknown => {
    if (typeof node === "string") {
      return ISO.test(node) ? new Date(fn(Date.parse(node), key)).toISOString() : node;
    }
    if (Array.isArray(node)) return node.map((item) => walk(item, key));
    if (node && typeof node === "object") {
      return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, walk(v, k)]));
    }
    return node;
  };
  return walk(value, "") as T;
}

/** Moves a database saved on `fromDay` forward by the whole days that passed since. */
export function shiftDays(db: DemoDB, fromDay: string, now = new Date()): DemoDB {
  const days = Math.round((Date.parse(dayKey(now)) - Date.parse(fromDay)) / DAY);
  return days ? mapDates(db, (time) => time + days * DAY) : db;
}

/**
 * Moves fresh seed data to today. Deadlines that were still ahead in the seed
 * stay ahead (even late in the evening); history is never in the future.
 */
export function alignToNow(db: DemoDB, seedNow: string, now = new Date()): DemoDB {
  const anchor = Date.parse(seedNow);
  const days = Math.round((Date.parse(dayKey(now)) - Date.parse(seedNow.slice(0, 10))) / DAY);
  return mapDates(db, (time, key) => {
    const shifted = time + days * DAY;
    if (key === "dueAt") {
      const due =
        time > anchor
          ? Math.max(shifted, now.getTime() + (time - anchor))
          : Math.min(shifted, now.getTime() - (anchor - time));
      // Deadlines read like real ones: on the quarter hour.
      return Math.round(due / QUARTER) * QUARTER;
    }
    return Math.min(shifted, now.getTime() - Math.max(0, anchor - time) / 10);
  });
}
