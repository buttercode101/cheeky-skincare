import { afterEach, describe, expect, it, vi } from "vitest";
import { webcrypto } from "node:crypto";
import {
  MAX_SYNC_BODY_BYTES,
  SyncConflictError,
  putSnapshot,
  type SyncBlobStore,
  type SyncSnapshot,
} from "@/lib/sync-store";
import { decryptEnvelope, encryptEnvelope, syncNow } from "@/lib/sync";
import { mergeEnvelopes } from "@/lib/db";
import { buildBackup } from "@/lib/export";
import type { SyncEnvelope } from "@/lib/types";

if (!globalThis.crypto?.subtle) {
  Object.defineProperty(globalThis, "crypto", { value: webcrypto });
}

/** In-memory store with the same atomic create / ETag CAS contract as Vercel Blob. */
class MemoryStore implements SyncBlobStore {
  private data = new Map<string, { body: string; etag: string }>();
  private seq = 0;

  async read(id: string): Promise<SyncSnapshot | null> {
    const rec = this.data.get(id);
    if (!rec) return null;
    return { payload: JSON.parse(rec.body), etag: rec.etag };
  }

  async create(id: string, body: string): Promise<{ etag?: string }> {
    if (this.data.has(id)) throw new SyncConflictError("already exists");
    const etag = `etag-${++this.seq}`;
    this.data.set(id, { body, etag });
    return { etag };
  }

  async replace(id: string, body: string, ifMatch: string): Promise<{ etag?: string }> {
    const rec = this.data.get(id);
    if (!rec || rec.etag !== ifMatch) throw new SyncConflictError("etag mismatch");
    const etag = `etag-${++this.seq}`;
    this.data.set(id, { body, etag });
    return { etag };
  }

  peek(id: string) {
    const rec = this.data.get(id);
    return rec ? JSON.parse(rec.body) : null;
  }
}

const ID = "a".repeat(40);
const payload = (tag: string) => ({
  v: 1,
  alg: "AES-GCM",
  id: ID,
  iv: "123456789012",
  data: `ciphertext-${tag}`,
  updatedAt: 1,
});

describe("atomic snapshot writes", () => {
  it("lets exactly one of two simultaneous first writers win", async () => {
    const store = new MemoryStore();
    const results = await Promise.all([
      putSnapshot(store, ID, payload("A"), 0),
      putSnapshot(store, ID, payload("B"), 0),
    ]);
    const winners = results.filter((r) => r.ok);
    const losers = results.filter((r) => !r.ok);
    expect(winners).toHaveLength(1);
    expect(losers).toHaveLength(1);
    if (!losers[0].ok) expect(losers[0].status).toBe(409);
    const stored = store.peek(ID);
    const winningTag = winners[0].ok ? (results[0].ok ? "A" : "B") : "";
    expect(stored.data).toBe(`ciphertext-${winningTag}`);
  });

  it("lets exactly one of two simultaneous writers with the same base win (ETag CAS)", async () => {
    const store = new MemoryStore();
    const first = await putSnapshot(store, ID, payload("base"), 0);
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    const results = await Promise.all([
      putSnapshot(store, ID, payload("A"), first.updatedAt),
      putSnapshot(store, ID, payload("B"), first.updatedAt),
    ]);
    expect(results.filter((r) => r.ok)).toHaveLength(1);
    const loser = results.find((r) => !r.ok);
    expect(loser && !loser.ok && loser.status).toBe(409);
    // The stored snapshot is one complete payload, never a mix of both.
    expect(["ciphertext-A", "ciphertext-B"]).toContain(store.peek(ID).data);
  });

  it("rejects a sequential stale writer without overwriting the newer snapshot", async () => {
    const store = new MemoryStore();
    const first = await putSnapshot(store, ID, payload("one"), 0);
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    const second = await putSnapshot(store, ID, payload("two"), first.updatedAt);
    expect(second.ok).toBe(true);
    if (!second.ok) return;
    expect(second.updatedAt).toBeGreaterThan(first.updatedAt);

    const stale = await putSnapshot(store, ID, payload("stale"), first.updatedAt);
    expect(stale.ok).toBe(false);
    if (!stale.ok) expect(stale.status).toBe(409);
    expect(store.peek(ID).data).toBe("ciphertext-two");
  });

  it("bumps updatedAt strictly even within the same millisecond", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00.000Z"));
    try {
      const store = new MemoryStore();
      const a = await putSnapshot(store, ID, payload("a"), 0);
      const b = a.ok ? await putSnapshot(store, ID, payload("b"), a.updatedAt) : null;
      const c = b && b.ok ? await putSnapshot(store, ID, payload("c"), b.updatedAt) : null;
      expect(a.ok && b && b.ok && c && c.ok).toBe(true);
      if (a.ok && b && b.ok && c && c.ok) {
        expect(b.updatedAt).toBe(a.updatedAt + 1);
        expect(c.updatedAt).toBe(b.updatedAt + 1);
      }
    } finally {
      vi.useRealTimers();
    }
  });

  it("rejects oversized payloads before touching the store", async () => {
    const store = new MemoryStore();
    const huge = { ...payload("huge"), data: "x".repeat(MAX_SYNC_BODY_BYTES) };
    const res = await putSnapshot(store, ID, huge, 0);
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.status).toBe(413);
    expect(store.peek(ID)).toBeNull();
  });

  it("surfaces non-conflict store errors instead of pretending they were races", async () => {
    const broken: SyncBlobStore = {
      read: async () => null,
      create: async () => {
        throw new Error("network down");
      },
      replace: async () => ({ etag: "x" }),
    };
    await expect(putSnapshot(broken, ID, payload("a"), 0)).rejects.toThrow("network down");
  });
});

function envWithStep(id: string, name: string, updatedAt: number): SyncEnvelope {
  const base = buildBackup(
    {
      profile: { name: "Sam", skinType: "oily", concerns: [], createdAt: 1, updatedAt },
      photos: [],
      products: [],
      steps: [
        {
          id,
          period: "AM",
          name,
          category: "cleanse",
          days: [0, 1, 2, 3, 4, 5, 6],
          createdAt: 1,
          updatedAt,
        },
      ],
      logs: {},
      feelings: [],
      exportedAt: updatedAt,
    },
    {},
  );
  return { ...base, exportedAt: updatedAt };
}

describe("syncNow conflict retry", () => {
  const originalFetch = globalThis.fetch;
  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it("re-pulls, re-merges and retries once when another writer wins the race", async () => {
    const passphrase = "Velvet-Orbit-Cactus-42";
    const remoteA = envWithStep("remote-a", "Remote A", 100);
    const remoteB = mergeEnvelopes(remoteA, envWithStep("remote-b", "Remote B", 200));
    const local = envWithStep("local", "Local", 150);

    let serverPayload = { ...(await encryptEnvelope(remoteA, passphrase)), updatedAt: 100 };
    let pulls = 0;
    let puts = 0;
    let conflictOnce = true;
    let finalEnvelope: SyncEnvelope | null = null;
    const json = (body: unknown, status = 200) =>
      new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

    globalThis.fetch = (async (_url: string | URL | Request, init?: RequestInit) => {
      const method = (init?.method || "GET").toUpperCase();
      if (method === "GET") {
        pulls++;
        return json({ ok: true, payload: serverPayload });
      }
      if (method === "PUT") {
        puts++;
        const body = JSON.parse(String(init?.body));
        if (conflictOnce) {
          conflictOnce = false;
          // Simulate another device landing a push between our pull and push.
          serverPayload = { ...(await encryptEnvelope(remoteB, passphrase)), updatedAt: 200 };
          return json({ ok: false, error: "conflict" }, 409);
        }
        if (body.baseUpdatedAt !== serverPayload.updatedAt) {
          return json({ ok: false, error: "conflict" }, 409);
        }
        finalEnvelope = await decryptEnvelope(body.payload, passphrase);
        serverPayload = { ...body.payload, updatedAt: 300 };
        return json({ ok: true, updatedAt: 300 });
      }
      return json({ ok: false }, 400);
    }) as typeof fetch;

    const applied: SyncEnvelope[] = [];
    const result = await syncNow(
      passphrase,
      async () => local,
      async (env) => {
        applied.push(env);
      },
      mergeEnvelopes,
    );

    expect(result.action).toBe("merged");
    expect(result.updatedAt).toBe(300);
    expect(pulls).toBe(2);
    expect(puts).toBe(2);
    expect(applied).toHaveLength(2);
    // Final pushed envelope includes local work plus both remote writes.
    expect(finalEnvelope).not.toBeNull();
    const names = ((finalEnvelope as SyncEnvelope | null)?.steps || []).map((s) => s.name).sort();
    expect(names).toEqual(["Local", "Remote A", "Remote B"]);
  });

  it("gives up with a conflict error after the retry budget", async () => {
    const passphrase = "Velvet-Orbit-Cactus-42";
    const remote = envWithStep("remote", "Remote", 100);
    let serverPayload = { ...(await encryptEnvelope(remote, passphrase)), updatedAt: 100 };
    const json = (body: unknown, status = 200) =>
      new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
    let pulls = 0;

    globalThis.fetch = (async (_url: string | URL | Request, init?: RequestInit) => {
      const method = (init?.method || "GET").toUpperCase();
      if (method === "GET") {
        pulls++;
        serverPayload = { ...serverPayload, updatedAt: serverPayload.updatedAt + 10 };
        return json({ ok: true, payload: { ...serverPayload, payloadFresh: pulls } });
      }
      return json({ ok: false, error: "conflict" }, 409);
    }) as typeof fetch;

    await expect(
      syncNow(passphrase, async () => envWithStep("local", "Local", 150), async () => {}, mergeEnvelopes),
    ).rejects.toMatchObject({ code: "conflict" });
    expect(pulls).toBe(2);
  });
});
