/**
 * IndexedDB implementation of `PlayerRepository`.
 *
 * IndexedDB rather than localStorage because the record holds structured data
 * (bundles with nested actions) that would otherwise be serialised by hand on
 * every save, and because localStorage writes are synchronous and block the
 * frame — this app saves after every action.
 *
 * Every call falls back to an in-memory repository if storage is unavailable,
 * which happens in private windows and when a browser blocks storage entirely.
 * Losing progress is better than a blank screen; ADR-0001 already lists storage
 * loss as an accepted risk with export/import as the mitigation.
 */

import { createMemoryRepository, type PlayerRecord, type PlayerRepository } from "./repository";

const DB_NAME = "star-life";
const DB_VERSION = 1;
const STORE = "player";
const RECORD_KEY = "current";

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function runTransaction<T>(
  db: IDBDatabase,
  mode: IDBTransactionMode,
  work: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE, mode);
    const request = work(transaction.objectStore(STORE));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export function createIndexedDbRepository(): PlayerRepository {
  // Resolved once and reused; a rejected promise means we are in fallback mode.
  let database: Promise<IDBDatabase> | null = null;
  const fallback = createMemoryRepository();
  let usingFallback = false;

  async function db(): Promise<IDBDatabase | null> {
    if (usingFallback) return null;
    if (typeof indexedDB === "undefined") {
      usingFallback = true;
      return null;
    }
    database ??= openDatabase();
    try {
      return await database;
    } catch {
      usingFallback = true;
      return null;
    }
  }

  return {
    async load() {
      const handle = await db();
      if (!handle) return fallback.load();
      try {
        const record = await runTransaction<PlayerRecord | undefined>(handle, "readonly", (s) =>
          s.get(RECORD_KEY),
        );
        return record ?? null;
      } catch {
        return fallback.load();
      }
    },

    async save(record) {
      const handle = await db();
      if (!handle) return fallback.save(record);
      try {
        await runTransaction(handle, "readwrite", (s) => s.put(record, RECORD_KEY));
      } catch {
        await fallback.save(record);
      }
    },

    async clear() {
      const handle = await db();
      if (!handle) return fallback.clear();
      try {
        await runTransaction(handle, "readwrite", (s) => s.delete(RECORD_KEY));
      } catch {
        await fallback.clear();
      }
    },
  };
}
