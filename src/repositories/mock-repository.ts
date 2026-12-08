import type { CollectionKey, DemoDB, EntityOf } from "@/domain/models";
import { createId } from "@/lib/id";
import { useDemoStore } from "@/stores/demo-store";
import type { Repository } from "./types";

type Row = { id: string };

export function createMockRepository<K extends CollectionKey>(
  key: K,
  idPrefix: string,
): Repository<EntityOf<K>> {
  type T = EntityOf<K>;
  const read = () => useDemoStore.getState().db[key] as unknown as Row[];
  const write = (next: Row[]) =>
    useDemoStore
      .getState()
      .setDb((db) => ({ ...db, [key]: next }) as unknown as DemoDB);

  return {
    async list() {
      return read() as unknown as T[];
    },
    async get(id) {
      return read().find((row) => row.id === id) as unknown as T | undefined;
    },
    async create(input) {
      const row = { ...input, id: input.id ?? createId(idPrefix) } as unknown as Row;
      write([...read(), row]);
      return row as unknown as T;
    },
    async update(id, patch) {
      const existing = read().find((row) => row.id === id);
      if (!existing) throw new Error(`${String(key)}: ${id} not found`);
      const updated = { ...existing, ...patch } as Row;
      write(read().map((row) => (row.id === id ? updated : row)));
      return updated as unknown as T;
    },
    async remove(id) {
      write(read().filter((row) => row.id !== id));
    },
  };
}
