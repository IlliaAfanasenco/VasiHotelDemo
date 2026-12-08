/**
 * LocalStorage wrapper that never throws. If storage is missing or blocked
 * (private mode, locked-down browsers, quota errors) it silently falls back to
 * an in-memory map so the app keeps working for the current page session.
 */
export type StorageMode = "local" | "memory";

export interface SafeStorage {
  readonly mode: StorageMode;
  read(key: string): string | null;
  /** Returns false when the value could only be kept in memory. */
  write(key: string, value: string): boolean;
  remove(key: string): void;
}

const memory = new Map<string, string>();

function probe(): Storage | null {
  try {
    const storage = window.localStorage;
    const key = "__vasi_probe__";
    storage.setItem(key, "1");
    storage.removeItem(key);
    return storage;
  } catch {
    return null;
  }
}

export function createSafeStorage(): SafeStorage {
  let backing = probe();
  return {
    get mode() {
      return backing ? "local" : "memory";
    },
    read(key) {
      if (backing) {
        try {
          return backing.getItem(key);
        } catch {
          backing = null;
        }
      }
      return memory.get(key) ?? null;
    },
    write(key, value) {
      if (backing) {
        try {
          backing.setItem(key, value);
          return true;
        } catch {
          backing = null;
        }
      }
      memory.set(key, value);
      return false;
    },
    remove(key) {
      memory.delete(key);
      try {
        backing?.removeItem(key);
      } catch {
        backing = null;
      }
    },
  };
}
