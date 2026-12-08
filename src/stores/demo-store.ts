"use client";

import { create } from "zustand";
import type { DemoDB } from "@/domain/models";
import { persistedDbSchema } from "@/domain/schemas";
import { clearMedia } from "@/lib/media-store";
import { dayKey, shiftDays } from "@/lib/rebase-dates";
import { DEFAULT_USER_ID, createSeedDb } from "@/mocks/seed";
import { createSafeStorage, type SafeStorage, type StorageMode } from "./safe-storage";

/** Bump when the shape of DemoDB changes; older saved data is replaced by the seed. */
export const STORE_VERSION = 6;
export const STORAGE_KEY = "vasi-demo-state";

/**
 * idle  = not initialised yet (server render and first client render)
 * ready = state restored (or freshly seeded) — the app can render
 * error = initialisation threw; `error` holds the real message, retry is possible
 */
export type InitStatus = "idle" | "ready" | "error";

interface PersistedShape {
  version: number;
  currentUserId: string;
  db: DemoDB;
  /** False until the visitor has picked a role on the welcome screen. */
  welcomed: boolean;
  /** Calendar day of the last save, so demo dates can follow the real day. */
  day: string;
}

interface DemoState {
  db: DemoDB;
  currentUserId: string;
  welcomed: boolean;
  status: InitStatus;
  storageMode: StorageMode;
  /** One-off message about how the saved data was handled (e.g. reset because damaged). */
  notice?: string;
  error?: string;

  initialize: () => void;
  switchUser: (userId: string) => void;
  showWelcome: () => void;
  /** Low-level write used only by repositories. */
  setDb: (updater: (db: DemoDB) => DemoDB) => void;
  resetDemo: () => void;
  dismissNotice: () => void;
}

let storage: SafeStorage | null = null;
let unsubscribe: (() => void) | null = null;
let saveTimer: ReturnType<typeof setTimeout> | null = null;

function isConsistent(db: DemoDB): boolean {
  const roleIds = new Set(db.roles.map((r) => r.id));
  return (
    db.users.length > 0 &&
    db.users.every((u) => roleIds.has(u.roleId)) &&
    db.roles.some((r) => r.key === "general_manager")
  );
}

/** Reads and validates saved data. Never throws; reports why it fell back. */
function load(store: SafeStorage): { db: DemoDB; currentUserId: string; welcomed: boolean; notice?: string } {
  const fresh = { db: createSeedDb(), currentUserId: DEFAULT_USER_ID, welcomed: false };
  const raw = store.read(STORAGE_KEY);
  if (!raw) return fresh;
  try {
    const parsed = JSON.parse(raw) as Partial<PersistedShape>;
    if (parsed.version !== STORE_VERSION) {
      return { ...fresh, notice: "Demo data was updated, so it was restored to the defaults." };
    }
    if (!persistedDbSchema.safeParse(parsed.db).success || !isConsistent(parsed.db as DemoDB)) {
      throw new Error("invalid shape");
    }
    const db = parsed.db as DemoDB;
    const currentUserId = db.users.some((u) => u.id === parsed.currentUserId)
      ? (parsed.currentUserId as string)
      : DEFAULT_USER_ID;
    const current = parsed.day ? shiftDays(db, parsed.day) : db;
    return { db: current, currentUserId, welcomed: parsed.welcomed === true };
  } catch {
    return { ...fresh, notice: "Saved demo data was damaged and has been reset to the defaults." };
  }
}

export const useDemoStore = create<DemoState>()((set, get) => {
  function save() {
    if (!storage) return;
    const { db, currentUserId, welcomed, status } = get();
    if (status !== "ready") return;
    const payload: PersistedShape = { version: STORE_VERSION, currentUserId, welcomed, db, day: dayKey(new Date()) };
    try {
      const ok = storage.write(STORAGE_KEY, JSON.stringify(payload));
      if (!ok && get().storageMode !== "memory") set({ storageMode: "memory" });
    } catch {
      if (get().storageMode !== "memory") set({ storageMode: "memory" });
    }
  }

  function scheduleSave() {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(save, 120);
  }

  return {
    db: createSeedDb(),
    currentUserId: DEFAULT_USER_ID,
    welcomed: false,
    status: "idle",
    storageMode: "local",

    initialize: () => {
      try {
        storage = storage ?? createSafeStorage();
        const loaded = load(storage);
        set({
          db: loaded.db,
          currentUserId: loaded.currentUserId,
          welcomed: loaded.welcomed,
          // StrictMode runs init twice; keep the first run's notice (the 2nd sees already-reset data).
          notice: loaded.notice ?? get().notice,
          error: undefined,
          status: "ready",
          storageMode: storage.mode,
        });
        if (!unsubscribe) {
          unsubscribe = useDemoStore.subscribe((state, prev) => {
            if (state.db !== prev.db || state.currentUserId !== prev.currentUserId || state.welcomed !== prev.welcomed) {
              scheduleSave();
            }
          });
          const flush = () => {
            if (saveTimer) clearTimeout(saveTimer);
            save();
          };
          window.addEventListener("pagehide", flush);
          document.addEventListener("visibilitychange", () => {
            if (document.visibilityState === "hidden") flush();
          });
        }
        save();
      } catch (e) {
        set({ status: "error", error: e instanceof Error ? e.message : String(e) });
      }
    },
    switchUser: (currentUserId) => set({ currentUserId, welcomed: true }),
    showWelcome: () => set({ welcomed: false }),
    setDb: (updater) => set((state) => ({ db: updater(state.db) })),
    resetDemo: () => {
      void clearMedia();
      set({ db: createSeedDb(), currentUserId: DEFAULT_USER_ID });
    },
    dismissNotice: () => set({ notice: undefined }),
  };
});

/** Removes saved data and re-initialises (used by the error screen). */
export function clearSavedDataAndRetry() {
  try {
    (storage ?? createSafeStorage()).remove(STORAGE_KEY);
  } catch {
    /* nothing else to do */
  }
  useDemoStore.getState().initialize();
}
