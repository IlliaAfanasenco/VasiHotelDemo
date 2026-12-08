import type { Entity } from "@/domain/models";

/**
 * Single data-access contract. The demo implements it over the Zustand store;
 * a production implementation will call the real API with the same signatures.
 */
export interface Repository<T extends Entity> {
  list(): Promise<T[]>;
  get(id: string): Promise<T | undefined>;
  create(input: Omit<T, "id"> & { id?: string }): Promise<T>;
  update(id: string, patch: Partial<Omit<T, "id">>): Promise<T>;
  remove(id: string): Promise<void>;
}
