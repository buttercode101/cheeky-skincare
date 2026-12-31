import { describe, expect, it } from "vitest";
import { webcrypto } from "node:crypto";
import {
  decryptEnvelope,
  deriveSyncId,
  deriveSyncKey,
  encryptEnvelope,
  keyLooksValid,
  keyStrength,
  snapshotFingerprint,
} from "@/lib/sync";
import { mergeEnvelopes } from "@/lib/db";
import { buildBackup } from "@/lib/export";
import type { SyncEnvelope } from "@/lib/types";

// Node 26 exposes WebCrypto globally, but make it explicit for older runtimes.
if (!globalThis.crypto?.subtle) {
  Object.defineProperty(globalThis, "crypto", { value: webcrypto });
}

function envelope(overrides: Partial<SyncEnvelope> = {}): SyncEnvelope {
  const base = buildBackup(
    {
      profile: { name: "Sam", skinType: "oily", concerns: [], createdAt: 10, updatedAt: 100 },
      photos: [],
      products: [],
      steps: [],
      logs: {},
      feelings: [],
      exportedAt: 100,
    },
    {},
  );
  return { ...base, exportedAt: 100, ...overrides };
}

describe("sync key model", () => {
  it("validates key length and reports strength", () => {
    expect(keyLooksValid("short")).toBe(false);
    expect(keyLooksValid("longenough")).toBe(true);
    expect(keyLooksValid("  padded-key  ")).toBe(true);
    expect(keyStrength("abc").score).toBe(0);
    expect(keyStrength("longenough").score).toBe(1);
    expect(keyStrength("Velvet-Orbit-Cactus-42").score).toBe(3);
    expect(keyStrength("velvet orbit cactus").score).toBe(2);
  });

  it("derives a deterministic 40-hex-char id that ignores case and outer whitespace", async () => {
    const a = await deriveSyncId("Velvet-Orbit-Cactus-42");
    const b = await deriveSyncId("  velvet-orbit-cactus-42 ");
    expect(a).toMatch(/^[a-f0-9]{40}$/);
    expect(a).toBe(b);
    const other = await deriveSyncId("Velvet-Orbit-Cactus-43");
    expect(other).not.toBe(a);
  });

  it("derives an AES-GCM key that encrypts/decrypts and fails with the wrong key", async () => {
    const id = await deriveSyncId("correct horse battery staple");
    const key = await deriveSyncKey("correct horse battery staple", id);
    expect(key.algorithm.name).toBe("AES-GCM");
    expect(key.extractable).toBe(false);

    const env = envelope({
      profile: { name: "Sam", skinType: "dry", concerns: ["redness"], createdAt: 1, updatedAt: 2 },
      exportedAt: 123,
    });
    const payload = await encryptEnvelope(env, "correct horse battery staple");
    expect(payload.v).toBe(1);
    expect(payload.alg).toBe("AES-GCM");
    expect(payload.id).toBe(id);
    // Ciphertext must not leak plaintext
    expect(payload.data).not.toContain("Sam");
    expect(payload.iv.length).toBeGreaterThanOrEqual(12);

    const decrypted = await decryptEnvelope(payload, "  Correct Horse Battery Staple ");
    expect(decrypted).toEqual(env);
    await expect(decryptEnvelope(payload, "wrong horse battery staple")).rejects.toThrow();
  });

  it("randomises the IV so the same snapshot encrypts differently each time", async () => {
    const env = envelope();
    const a = await encryptEnvelope(env, "some-long-key-123");
    const b = await encryptEnvelope(env, "some-long-key-123");
    expect(a.iv).not.toBe(b.iv);
    expect(a.data).not.toBe(b.data);
    expect(await decryptEnvelope(a, "some-long-key-123")).toEqual(env);
    expect(await decryptEnvelope(b, "some-long-key-123")).toEqual(env);
  });

  it("rejects tampered payloads (AES-GCM authentication)", async () => {
    const env = envelope();
    const payload = await encryptEnvelope(env, "some-long-key-123");
    const tampered = { ...payload, data: payload.data.slice(0, -4) + (payload.data.endsWith("AAAA") ? "BBBB" : "AAAA") };
    await expect(decryptEnvelope(tampered, "some-long-key-123")).rejects.toThrow();
    await expect(decryptEnvelope({ ...payload, id: "0".repeat(40) }, "some-long-key-123")).rejects.toThrow(/match/i);
  });
});

describe("snapshot fingerprint", () => {
  it("is stable across export timestamps and record ordering", () => {
    const a = envelope({ exportedAt: 1 });
    const b = { ...a, exportedAt: 999 };
    expect(snapshotFingerprint(a)).toBe(snapshotFingerprint(b));

    const withSteps = envelope({
      steps: [
        { id: "b", period: "PM", name: "B", category: "cleanse", days: [1], createdAt: 1, updatedAt: 1 },
        { id: "a", period: "AM", name: "A", category: "cleanse", days: [1], createdAt: 1, updatedAt: 1 },
      ],
    });
    const reversed = { ...withSteps, steps: [...withSteps.steps].reverse() };
    expect(snapshotFingerprint(withSteps)).toBe(snapshotFingerprint(reversed));
  });

  it("changes when any single record is modified, even if counts stay the same", () => {
    const a = envelope({
      steps: [{ id: "a", period: "AM", name: "Cleanse", category: "cleanse", days: [1], createdAt: 1, updatedAt: 1 }],
    });
    const b = envelope({
      steps: [{ id: "a", period: "AM", name: "Cleanse!", category: "cleanse", days: [1], createdAt: 1, updatedAt: 2 }],
    });
    expect(snapshotFingerprint(a)).not.toBe(snapshotFingerprint(b));
  });
});

describe("mergeEnvelopes", () => {
  const step = (id: string, name: string, updatedAt: number) => ({
    id,
    period: "AM" as const,
    name,
    category: "cleanse" as const,
    days: [0, 1, 2, 3, 4, 5, 6],
    createdAt: 1,
    updatedAt,
  });

  it("keeps the newest version of each record from both sides", () => {
    const local = envelope({
      steps: [step("a", "Local A", 100), step("b", "Local B", 100)],
      profile: { name: "Local", skinType: "", concerns: [], createdAt: 1, updatedAt: 100 },
    });
    const remote = envelope({
      steps: [step("a", "Remote A", 200), step("c", "Remote C", 50)],
      profile: { name: "Remote", skinType: "dry", concerns: [], createdAt: 1, updatedAt: 200 },
    });
    const merged = mergeEnvelopes(local, remote);
    const names = Object.fromEntries(merged.steps.map((s) => [s.id, s.name]));
    expect(names).toEqual({ a: "Remote A", b: "Local B", c: "Remote C" });
    expect(merged.profile.name).toBe("Remote");
  });

  it("applies tombstones so deletions propagate, including over older edits", () => {
    const recent = Date.now() - 5 * 86400000;
    const local = envelope({ steps: [step("a", "A", recent - 100), step("b", "B", recent - 100)] });
    const remote = envelope({
      steps: [step("a", "A edited", recent - 50)],
      tombstones: [{ id: "steps:a", at: recent }, { id: "steps:b", at: recent - 50 }],
    });
    const merged = mergeEnvelopes(local, remote);
    expect(merged.steps).toHaveLength(0);
    // Tombstones themselves are carried forward
    expect(merged.tombstones.map((t) => t.id).sort()).toEqual(["steps:a", "steps:b"]);
  });

  it("keeps a newer edit that outlives an older tombstone", () => {
    const recent = Date.now() - 5 * 86400000;
    const local = envelope({ products: [] });
    const remote = envelope({
      steps: [step("a", "recreated", recent + 100)],
      tombstones: [{ id: "steps:a", at: recent }],
    });
    const merged = mergeEnvelopes(local, remote);
    expect(merged.steps.map((s) => s.name)).toEqual(["recreated"]);
  });

  it("drops photo blobs whose photo was deleted", () => {
    const photo = {
      id: "p1",
      createdAt: 1,
      dateKey: "2026-01-01",
      thumb: "data:x",
      width: 10,
      height: 10,
      scores: { glow: 1, redness: 1, pigmentation: 1, texture: 1, pores: 1, breakouts: 1 },
      overall: 50,
      analysis: { lighting: "good" as const, confidence: 0.8, skinCoverage: 0.5, raw: { meanLuma: 150, redness: 12, spotDensity: 0.02, texture: 4, darkDotDensity: 0.01, rednessBlobs: 1 }, notes: [] },
      updatedAt: 100,
    };
    const local = envelope({ photos: [photo], blobs: { "photo:p1": "data:local" } });
    const remote = envelope({ photos: [], blobs: {}, tombstones: [{ id: "photos:p1", at: 150 }] });
    const merged = mergeEnvelopes(local, remote);
    expect(merged.photos).toHaveLength(0);
    expect(merged.blobs).toEqual({});
  });

  it("prefers the winning photo's blob and merges logs/feelings by date", () => {
    const basePhoto = {
      createdAt: 1,
      dateKey: "2026-01-01",
      thumb: "data:x",
      width: 10,
      height: 10,
      scores: { glow: 1, redness: 1, pigmentation: 1, texture: 1, pores: 1, breakouts: 1 },
      overall: 50,
      analysis: { lighting: "good" as const, confidence: 0.8, skinCoverage: 0.5, raw: { meanLuma: 150, redness: 12, spotDensity: 0.02, texture: 4, darkDotDensity: 0.01, rednessBlobs: 1 }, notes: [] },
    };
    const local = envelope({
      photos: [{ ...basePhoto, id: "p1", overall: 60, updatedAt: 100 }],
      blobs: { "photo:p1": "data:local-old" },
      routineLogs: [{ dateKey: "2026-01-01", am: { a: 1 }, pm: {}, updatedAt: 100 }],
      feelings: [{ dateKey: "2026-01-01", mood: 3, updatedAt: 100 }],
    });
    const remote = envelope({
      photos: [{ ...basePhoto, id: "p1", overall: 75, updatedAt: 200 }],
      blobs: { "photo:p1": "data:remote-new" },
      routineLogs: [{ dateKey: "2026-01-01", am: { a: 1, b: 2 }, pm: {}, updatedAt: 200 }],
      feelings: [{ dateKey: "2026-01-01", mood: 5, updatedAt: 200 }],
    });
    const merged = mergeEnvelopes(local, remote);
    expect(merged.photos[0].overall).toBe(75);
    expect(merged.blobs["photo:p1"]).toBe("data:remote-new");
    expect(merged.routineLogs[0].am).toEqual({ a: 1, b: 2 });
    expect(merged.feelings[0].mood).toBe(5);
  });

  it("is idempotent: merging an envelope with itself changes nothing", () => {
    const a = envelope({
      steps: [step("a", "A", 100)],
      products: [
        { id: "p", name: "Cleanser", brand: "B", category: "cleanser", ingredientsText: "Aqua", source: "manual", createdAt: 1, updatedAt: 5 },
      ],
    });
    const merged = mergeEnvelopes(a, a);
    expect(merged.steps).toEqual(a.steps);
    expect(merged.products).toEqual(a.products);
    expect(snapshotFingerprint(merged)).toBe(snapshotFingerprint(a));
  });
});
