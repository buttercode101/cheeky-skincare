import type { SyncEnvelope } from "./types";
import { MAX_SYNC_BODY_BYTES } from "./sync-store";

/**
 * Optional encrypted sync — "Sync Key" model.
 *
 *  - You invent a passphrase. It never leaves your device.
 *  - syncId = SHA-256("cheeky-sync-id-v1:" + passphrase) — the server only ever
 *    sees this opaque id and an AES-GCM ciphertext blob. No email, no account.
 *  - Encryption key = PBKDF2-SHA256(passphrase, salt derived from syncId, 210k).
 *  - Anyone who knows the passphrase can read the data (it's a shared secret),
 *    so use a long one and don't reuse a password you care about elsewhere.
 */

export const SYNC_KEY_STORAGE = "cheeky.sync.key";
export const SYNC_REMEMBER_STORAGE = "cheeky.sync.remember";
export const SYNC_AUTO_STORAGE = "cheeky.sync.auto";
export const SYNC_LAST_STORAGE = "cheeky.sync.last";

const ITERATIONS = 210_000;

export interface EncryptedPayload {
  v: 1;
  alg: "AES-GCM";
  id: string;
  iv: string;
  data: string;
  updatedAt: number;
}

function normKey(key: string): string {
  return key.trim().toLowerCase().normalize("NFKC");
}

export function keyLooksValid(key: string): boolean {
  // A short passphrase is crackable; encourage 12+ characters (not enforced hard,
  // but the UI shows a strength hint).
  return normKey(key).length >= 8;
}

export function keyStrength(key: string): { score: 0 | 1 | 2 | 3; label: string } {
  const k = key.trim();
  if (k.length < 8) return { score: 0, label: "Too short — use at least 8 characters" };
  let variety = 0;
  if (/[a-z]/.test(k)) variety++;
  if (/[A-Z]/.test(k)) variety++;
  if (/\d/.test(k)) variety++;
  if (/[^A-Za-z0-9]/.test(k)) variety++;
  if (k.length >= 20 && variety >= 3) return { score: 3, label: "Strong" };
  if (k.length >= 14 && variety >= 2) return { score: 2, label: "Good" };
  return { score: 1, label: "Okay — longer is safer" };
}

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function toHex(buf: ArrayBuffer): string {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function b64encode(buf: ArrayBuffer | Uint8Array): string {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let bin = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

function b64decode(s: string): Uint8Array<ArrayBuffer> {
  const bin = atob(s);
  const out = new Uint8Array(new ArrayBuffer(bin.length));
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export async function deriveSyncId(passphrase: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(`cheeky-sync-id-v1:${normKey(passphrase)}`));
  // 40 hex chars = 160 bits: plenty to avoid collisions, tidy in a URL.
  return toHex(digest).slice(0, 40);
}

export async function deriveSyncKey(passphrase: string, syncId: string): Promise<CryptoKey> {
  const base = await crypto.subtle.importKey("raw", encoder.encode(normKey(passphrase)), "PBKDF2", false, [
    "deriveKey",
  ]);
  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: encoder.encode(`cheeky-sync-salt-v1:${syncId}`),
      iterations: ITERATIONS,
      hash: "SHA-256",
    },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

export async function encryptEnvelope(envelope: SyncEnvelope, passphrase: string): Promise<EncryptedPayload> {
  const syncId = await deriveSyncId(passphrase);
  const key = await deriveSyncKey(passphrase, syncId);
  const iv = crypto.getRandomValues(new Uint8Array(new ArrayBuffer(12)));
  const plain = encoder.encode(JSON.stringify(envelope));
  const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plain);
  return {
    v: 1,
    alg: "AES-GCM",
    id: syncId,
    iv: b64encode(iv),
    data: b64encode(cipher),
    updatedAt: Date.now(),
  };
}

export async function decryptEnvelope(payload: EncryptedPayload, passphrase: string): Promise<SyncEnvelope> {
  if (payload?.v !== 1 || payload.alg !== "AES-GCM" || !payload.iv || !payload.data) {
    throw new Error("That sync snapshot is in an unexpected format.");
  }
  const syncId = await deriveSyncId(passphrase);
  if (payload.id !== syncId) throw new Error("That sync key doesn't match this snapshot.");
  const key = await deriveSyncKey(passphrase, syncId);
  let plain: ArrayBuffer;
  try {
    plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64decode(payload.iv) }, key, b64decode(payload.data));
  } catch {
    throw new Error("We couldn't unlock your sync snapshot. Check your sync key and try again.");
  }
  const env = JSON.parse(decoder.decode(plain)) as SyncEnvelope;
  if (!env || env.version !== 1) throw new Error("That backup was made by an unsupported version of Cheeky.");
  return env;
}

export type SyncErrorCode = "not_configured" | "network" | "not_found" | "too_large" | "bad_key" | "server" | "conflict";

export class SyncError extends Error {
  code: SyncErrorCode;
  constructor(code: SyncErrorCode, message: string) {
    super(message);
    this.code = code;
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, { ...init, cache: "no-store" });
  } catch {
    throw new SyncError("network", "Can't reach the sync server. Your data is safe on this device — try again when you're online.");
  }
  if (res.status === 404) throw new SyncError("not_found", "No snapshot found yet.");
  if (res.status === 503) {
    const body = await safeJson(res);
    throw new SyncError("not_configured", body?.error || "Sync isn't available on this deployment yet.");
  }
  if (res.status === 413) throw new SyncError("too_large", "This snapshot is too large for the sync relay. Export a backup instead, or remove some photos.");
  if (res.status === 409) throw new SyncError("conflict", "Someone else pushed at the same time. Try again.");
  if (!res.ok) {
    const body = await safeJson(res);
    throw new SyncError("server", body?.error || `Sync server hiccup (${res.status}).`);
  }
  return (await res.json()) as T;
}

async function safeJson(res: Response): Promise<any> {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

export async function pullRemote(passphrase: string): Promise<{ payload: EncryptedPayload | null; envelope: SyncEnvelope | null }> {
  const syncId = await deriveSyncId(passphrase);
  try {
    const res = await request<{ ok: true; payload: EncryptedPayload }>(`/api/sync/${syncId}`);
    const envelope = await decryptEnvelope(res.payload, passphrase);
    return { payload: res.payload, envelope };
  } catch (err) {
    if (err instanceof SyncError && err.code === "not_found") return { payload: null, envelope: null };
    throw err;
  }
}

export async function pushRemote(passphrase: string, envelope: SyncEnvelope, baseUpdatedAt?: number): Promise<{ updatedAt: number; payload: EncryptedPayload }> {
  const payload = await encryptEnvelope(envelope, passphrase);
  const body = JSON.stringify({ payload, baseUpdatedAt });
  // Preflight the same cap the relay enforces so oversized snapshots fail
  // immediately with an actionable message instead of a network round trip.
  const bytes = new TextEncoder().encode(body).length;
  if (bytes > MAX_SYNC_BODY_BYTES) {
    const mb = (bytes / 1024 / 1024).toFixed(1);
    throw new SyncError(
      "too_large",
      `This encrypted snapshot is about ${mb} MB — over the 4.2 MB sync limit. Export a JSON backup to move photos, or remove some check-ins. Nothing was uploaded.`,
    );
  }
  const res = await request<{ ok: true; updatedAt: number }>(`/api/sync/${payload.id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body,
  });
  return { updatedAt: res.updatedAt, payload };
}

export interface RoundTripResult {
  envelope: SyncEnvelope;
  action: "pushed" | "pulled" | "merged";
  updatedAt: number;
}

/**
 * Full sync: pull remote, merge with local (handled by caller), push merged.
 * The caller passes snapshot callbacks so this module stays usable in tests.
 */
export async function syncNow(
  passphrase: string,
  getLocal: () => Promise<SyncEnvelope>,
  applyMerged: (env: SyncEnvelope) => Promise<void>,
  merge: (a: SyncEnvelope, b: SyncEnvelope) => SyncEnvelope,
  opts: { maxAttempts?: number } = {},
): Promise<RoundTripResult> {
  const maxAttempts = Math.max(1, opts.maxAttempts ?? 2);
  let lastConflict: unknown = null;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const remote = await pullRemote(passphrase);
    const local = await getLocal();
    if (!remote.payload || !remote.envelope) {
      try {
        const pushed = await pushRemote(passphrase, local, 0);
        return { envelope: local, action: "pushed", updatedAt: pushed.updatedAt };
      } catch (err) {
        if (err instanceof SyncError && err.code === "conflict" && attempt < maxAttempts - 1) {
          lastConflict = err;
          continue;
        }
        throw err;
      }
    }
    const merged = merge(local, remote.envelope);
    // Only push if the merged snapshot differs from what's already remote.
    // Compare a canonical fingerprint (ignores exportedAt, which changes on every load).
    const changedLocally = snapshotFingerprint(merged) !== snapshotFingerprint(remote.envelope);
    await applyMerged(merged);
    if (changedLocally) {
      try {
        const pushed = await pushRemote(passphrase, merged, remote.payload.updatedAt);
        return { envelope: merged, action: "merged", updatedAt: pushed.updatedAt };
      } catch (err) {
        // Another writer won the race after our pull. Re-pull, re-merge with
        // the newest remote snapshot and retry the conditional push once.
        if (err instanceof SyncError && err.code === "conflict" && attempt < maxAttempts - 1) {
          lastConflict = err;
          continue;
        }
        throw err;
      }
    }
    return { envelope: merged, action: "pulled", updatedAt: remote.payload.updatedAt };
  }
  throw lastConflict ?? new SyncError("conflict", "Someone else pushed at the same time. Try again.");
}

/** Deterministic content fingerprint of a snapshot, ignoring volatile fields. */
export function snapshotFingerprint(env: SyncEnvelope): string {
  const sortBy = <T,>(arr: T[], key: (x: T) => string): T[] => [...arr].sort((a, b) => key(a).localeCompare(key(b)));
  return JSON.stringify({
    profile: env.profile,
    photos: sortBy(env.photos, (p) => p.id),
    blobs: Object.keys(env.blobs)
      .sort()
      .map((k) => [k, env.blobs[k]]),
    products: sortBy(env.products, (p) => p.id),
    steps: sortBy(env.steps, (s) => s.id),
    routineLogs: sortBy(env.routineLogs, (l) => l.dateKey),
    feelings: sortBy(env.feelings, (f) => f.dateKey),
    tombstones: sortBy(env.tombstones, (t) => t.id),
  });
}
