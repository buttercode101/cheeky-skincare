/**
 * Atomic compare-and-swap protocol for encrypted sync snapshots.
 *
 * Kept free of SDK imports so it can be unit-tested against an in-memory store
 * (see tests/sync-store.test.ts). The Vercel Blob adapter lives in
 * sync-vercel-store.ts and maps ETag preconditions / create-if-absent failures
 * to SyncConflictError.
 */

export const MAX_SYNC_BODY_BYTES = 4_200_000;

export interface SyncSnapshot {
  payload: any;
  etag: string;
}

export interface SyncBlobStore {
  /** Read the current snapshot plus its atomically-checked ETag. */
  read(id: string): Promise<SyncSnapshot | null>;
  /** Create a new snapshot only if none exists. Throws SyncConflictError if it does. */
  create(id: string, body: string): Promise<{ etag?: string }>;
  /** Replace a snapshot only if its current ETag matches ifMatch. Throws SyncConflictError otherwise. */
  replace(id: string, body: string, ifMatch: string): Promise<{ etag?: string }>;
}

export class SyncConflictError extends Error {
  constructor(message = "Snapshot changed concurrently.") {
    super(message);
    this.name = "SyncConflictError";
  }
}

export type PutSnapshotResult =
  | { ok: true; updatedAt: number }
  | { ok: false; status: 409 | 413; error: string };

const encoder = new TextEncoder();

export function byteLength(text: string): number {
  return encoder.encode(text).length;
}

function normalizeBase(baseUpdatedAt: unknown): number {
  return typeof baseUpdatedAt === "number" && Number.isFinite(baseUpdatedAt) && baseUpdatedAt >= 0
    ? baseUpdatedAt
    : 0;
}

/**
 * Insert or conditionally replace one snapshot.
 *
 * Reads are only used for the optimistic base check and to learn the current
 * ETag; the actual write is a single conditional operation in the store, so two
 * simultaneous writers with the same base can never both succeed.
 */
export async function putSnapshot(
  store: SyncBlobStore,
  id: string,
  payload: any,
  baseUpdatedAt: unknown,
): Promise<PutSnapshotResult> {
  const base = normalizeBase(baseUpdatedAt);
  const existing = await store.read(id);
  const existingUpdatedAt =
    existing && typeof existing.payload?.updatedAt === "number" ? existing.payload.updatedAt : 0;

  if (existing && existingUpdatedAt !== base) {
    return {
      ok: false,
      status: 409,
      error: "Someone pushed a newer snapshot at the same time. Pull again and retry.",
    };
  }

  // The stored envelope's updatedAt is the server's optimistic-concurrency
  // token, bumped on each accepted write.
  const stored = { ...payload, updatedAt: Math.max(Date.now(), existingUpdatedAt + 1) };
  const serialized = JSON.stringify(stored);
  if (byteLength(serialized) > MAX_SYNC_BODY_BYTES) {
    return { ok: false, status: 413, error: "Snapshot too large for the sync relay." };
  }

  try {
    if (existing) {
      if (!existing.etag) throw new Error("Sync store did not return an ETag.");
      await store.replace(id, serialized, existing.etag);
    } else {
      await store.create(id, serialized);
    }
  } catch (err) {
    if (err instanceof SyncConflictError) {
      return {
        ok: false,
        status: 409,
        error: "Someone pushed a newer snapshot at the same time. Pull again and retry.",
      };
    }
    throw err;
  }

  return { ok: true, updatedAt: stored.updatedAt };
}
