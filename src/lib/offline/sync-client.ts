"use client";

import {
  clearOfflineData,
  deleteOutboxMutation,
  listOutboxMutations,
  putOutboxMutation,
  type OfflineMutationType,
  type OutboxMutation,
} from "./db";

export interface SyncBatchItemResult {
  idempotency_key: string;
  type: OfflineMutationType;
  status: "applied" | "duplicate_ignored" | "validation_error";
  server_id?: string;
  error?: string;
}

export interface FlushOutboxSummary {
  synced: number;
  duplicates: number;
  failed: number;
  remaining: number;
  lockedOut: boolean;
  errors: string[];
}

export async function enqueueOfflineMutation(
  type: OfflineMutationType,
  payload: Record<string, unknown>,
  options: { idempotencyKey?: string; clientOccurredAt?: string } = {}
): Promise<{ mutation: OutboxMutation; pendingCount: number }> {
  const now = new Date().toISOString();
  const mutation: OutboxMutation = {
    idempotency_key: options.idempotencyKey || crypto.randomUUID(),
    type,
    client_occurred_at: options.clientOccurredAt || now,
    payload,
    created_at: now,
    attempts: 0,
    last_error: null,
  };

  await putOutboxMutation(mutation);
  const all = await listOutboxMutations();
  return { mutation, pendingCount: all.length };
}

export async function flushOfflineOutbox(): Promise<FlushOutboxSummary> {
  const pending = await listOutboxMutations();
  if (pending.length === 0) {
    return { synced: 0, duplicates: 0, failed: 0, remaining: 0, lockedOut: false, errors: [] };
  }

  const res = await fetch("/api/v1/sync/batch", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      mutations: pending.map((m) => ({
        idempotency_key: m.idempotency_key,
        type: m.type,
        client_occurred_at: m.client_occurred_at,
        payload: m.payload,
      })),
    }),
  });

  if (res.status === 401 || res.status === 403) {
    await clearOfflineData();
    return {
      synced: 0,
      duplicates: 0,
      failed: pending.length,
      remaining: 0,
      lockedOut: true,
      errors: ["Session expired or account locked. Local offline cache cleared."],
    };
  }

  if (!res.ok) {
    throw new Error(`Sync failed with HTTP ${res.status}`);
  }

  const body = (await res.json()) as { results: SyncBatchItemResult[] };
  let synced = 0;
  let duplicates = 0;
  let failed = 0;
  const errors: string[] = [];

  for (const item of body.results || []) {
    if (item.status === "applied") {
      synced += 1;
      await deleteOutboxMutation(item.idempotency_key);
    } else if (item.status === "duplicate_ignored") {
      duplicates += 1;
      await deleteOutboxMutation(item.idempotency_key);
    } else {
      failed += 1;
      const errMsg = item.error || `Validation error on ${item.type}`;
      errors.push(errMsg);
      const original = pending.find((p) => p.idempotency_key === item.idempotency_key);
      if (original) {
        await putOutboxMutation({
          ...original,
          attempts: original.attempts + 1,
          last_error: errMsg,
        });
      }
    }
  }

  const remaining = (await listOutboxMutations()).length;
  return { synced, duplicates, failed, remaining, lockedOut: false, errors };
}
