"use client";

export type OfflineMutationType =
  | "SHIFT_CHECK_IN"
  | "SHIFT_CHECK_OUT"
  | "TRIP_START"
  | "TRIP_BREADCRUMBS"
  | "TRIP_END"
  | "FUEL_CREATE"
  | "EXPENSE_CREATE"
  | "ISSUE_CREATE";

export interface OutboxMutation {
  idempotency_key: string;
  type: OfflineMutationType;
  client_occurred_at: string;
  payload: Record<string, unknown>;
  created_at: string;
  attempts: number;
  last_error?: string | null;
}

export interface PendingMediaRecord {
  idempotency_key: string;
  purpose: "driver_passport" | "fuel_receipt";
  mime_type: string;
  byte_size: number;
  blob: Blob;
  created_at: string;
}

const DB_NAME = "uhas_fleet_offline_v1";
const DB_VERSION = 1;
const STORE_CACHE = "cache";
const STORE_OUTBOX = "outbox";
const STORE_MEDIA = "pending_media";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB is unavailable in this environment."));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_CACHE)) {
        db.createObjectStore(STORE_CACHE, { keyPath: "key" });
      }
      if (!db.objectStoreNames.contains(STORE_OUTBOX)) {
        db.createObjectStore(STORE_OUTBOX, { keyPath: "idempotency_key" });
      }
      if (!db.objectStoreNames.contains(STORE_MEDIA)) {
        db.createObjectStore(STORE_MEDIA, { keyPath: "idempotency_key" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error("Failed to open IndexedDB."));
  });
}

function runTx<T>(
  storeName: string,
  mode: IDBTransactionMode,
  op: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(storeName, mode);
        const store = tx.objectStore(storeName);
        const req = op(store);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error || new Error("IndexedDB request failed."));
        tx.oncomplete = () => db.close();
        tx.onerror = () => {
          db.close();
          reject(tx.error || new Error("IndexedDB transaction failed."));
        };
      })
  );
}

export async function saveCachedValue<T>(key: string, value: T): Promise<void> {
  await runTx(STORE_CACHE, "readwrite", (store) =>
    store.put({ key, value, updated_at: new Date().toISOString() })
  );
}

export async function getCachedValue<T>(key: string): Promise<T | null> {
  const rec = await runTx<{ key: string; value: T } | undefined>(STORE_CACHE, "readonly", (store) =>
    store.get(key)
  );
  return rec ? rec.value : null;
}

export async function putOutboxMutation(mutation: OutboxMutation): Promise<void> {
  await runTx(STORE_OUTBOX, "readwrite", (store) => store.put(mutation));
}

export async function listOutboxMutations(): Promise<OutboxMutation[]> {
  const all = await runTx<OutboxMutation[]>(STORE_OUTBOX, "readonly", (store) => store.getAll());
  return all.sort(
    (a, b) => new Date(a.client_occurred_at).getTime() - new Date(b.client_occurred_at).getTime()
  );
}

export async function deleteOutboxMutation(idempotencyKey: string): Promise<void> {
  await runTx(STORE_OUTBOX, "readwrite", (store) => store.delete(idempotencyKey));
}

export async function putPendingMedia(record: PendingMediaRecord): Promise<void> {
  await runTx(STORE_MEDIA, "readwrite", (store) => store.put(record));
}

export async function listPendingMedia(): Promise<PendingMediaRecord[]> {
  return runTx<PendingMediaRecord[]>(STORE_MEDIA, "readonly", (store) => store.getAll());
}

export async function deletePendingMedia(idempotencyKey: string): Promise<void> {
  await runTx(STORE_MEDIA, "readwrite", (store) => store.delete(idempotencyKey));
}

/**
 * Wipes cached driver PII, queued mutations, and pending media (e.g. on logout or account lockout).
 */
export async function clearOfflineData(): Promise<void> {
  if (typeof indexedDB === "undefined") return;
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([STORE_CACHE, STORE_OUTBOX, STORE_MEDIA], "readwrite");
      tx.objectStore(STORE_CACHE).clear();
      tx.objectStore(STORE_OUTBOX).clear();
      tx.objectStore(STORE_MEDIA).clear();
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    // Ignore storage cleanup errors in private browsing modes
  }
}
