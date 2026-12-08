/**
 * Videos and voice notes are too large for LocalStorage, so they live in
 * IndexedDB on this device. If IndexedDB is unavailable they are kept in memory
 * for the current page only. Nothing is uploaded anywhere.
 */

const DB_NAME = "vasi-demo-media";
const STORE = "media";
const memory = new Map<string, Blob>();

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function run<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const request = action(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(request.result);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

export async function saveMedia(key: string, blob: Blob): Promise<void> {
  try {
    await run("readwrite", (s) => s.put(blob, key));
  } catch {
    memory.set(key, blob);
  }
}

export async function loadMedia(key: string): Promise<Blob | undefined> {
  if (memory.has(key)) return memory.get(key);
  try {
    return await run<Blob | undefined>("readonly", (s) => s.get(key) as IDBRequest<Blob | undefined>);
  } catch {
    return undefined;
  }
}

export async function removeMedia(key: string): Promise<void> {
  memory.delete(key);
  try {
    await run("readwrite", (s) => s.delete(key));
  } catch {
    /* nothing to remove */
  }
}

export async function clearMedia(): Promise<void> {
  memory.clear();
  try {
    await run("readwrite", (s) => s.clear());
  } catch {
    /* nothing to clear */
  }
}
