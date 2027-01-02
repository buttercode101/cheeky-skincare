import { describe, expect, it } from "vitest";
import { webcrypto } from "node:crypto";
import { decodeImportBlobs, importReportWarning, mergeEnvelopes, previewImportReport } from "@/lib/db";
import { buildBackup } from "@/lib/export";
import { snapshotFingerprint } from "@/lib/sync";
import type { PhotoEntry, SyncEnvelope } from "@/lib/types";

if (!globalThis.crypto?.subtle) {
  Object.defineProperty(globalThis, "crypto", { value: webcrypto });
}

const photo = (id: string, updatedAt: number, note = ""): PhotoEntry => ({
  id,
  createdAt: updatedAt,
  dateKey: "2026-01-01",
  thumb: "data:image/png;base64,AAAA",
  width: 10,
  height: 10,
  scores: { glow: 50, redness: 50, pigmentation: 50, texture: 50, pores: 50, breakouts: 50 },
  overall: 50,
  analysis: {
    lighting: "good",
    confidence: 0.8,
    skinCoverage: 0.5,
    raw: { meanLuma: 150, redness: 12, spotDensity: 0.02, texture: 4, darkDotDensity: 0.01, rednessBlobs: 1 },
    notes: [],
  },
  note,
  updatedAt,
});

function env(overrides: Partial<SyncEnvelope> = {}): SyncEnvelope {
  const base = buildBackup(
    {
      profile: { name: "Sam", skinType: "oily", concerns: [], createdAt: 1, updatedAt: 100 },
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

describe("restore blob reporting", () => {
  const png = "data:image/png;base64,iVBORw0KGgo=";

  it("distinguishes intact, missing and corrupt full-size photo blobs", () => {
    const backup = env({
      photos: [photo("ok", 1), photo("missing", 2), photo("corrupt", 3)],
      blobs: { "photo:ok": png, "photo:corrupt": "data:image/png;base64,%%%not-base64%%%" },
    });
    const preview = previewImportReport(backup);
    expect(preview.totalPhotos).toBe(3);
    expect(preview.restoredBlobs).toBe(1);
    expect(preview.missingBlobs).toEqual(["missing"]);
    expect(preview.corruptBlobs).toEqual(["corrupt"]);

    const warning = importReportWarning(preview);
    expect(warning).toMatch(/1 check-in had no full-size photo/i);
    expect(warning).toMatch(/1 full-size photo couldn't be read/i);
    expect(warning).toMatch(/Scores, notes and thumbnails were restored/i);
  });

  it("returns no warning when every blob decodes", () => {
    const backup = env({ photos: [photo("ok", 1)], blobs: { "photo:ok": png } });
    const preview = previewImportReport(backup);
    expect(preview.missingBlobs).toEqual([]);
    expect(preview.corruptBlobs).toEqual([]);
    expect(importReportWarning(preview)).toBeNull();
  });

  it("decodeImportBlobs only decodes requested ids and reports each failure", () => {
    const res = decodeImportBlobs(["a", "b", "c"], {
      "photo:a": png,
      "photo:b": "data:text/plain;base64,!!!",
      "photo:extra": png,
    });
    expect(res.blobs.map((b) => b.id)).toEqual(["a"]);
    expect(res.missing).toEqual(["c"]);
    expect(res.corrupt).toEqual(["b"]);
  });
});

describe("merge consistency across devices", () => {
  const step = (id: string, name: string, updatedAt: number) => ({
    id,
    period: "AM" as const,
    name,
    category: "cleanse" as const,
    days: [0, 1, 2, 3, 4, 5, 6],
    createdAt: 1,
    updatedAt,
  });

  it("delete on one device beats a simultaneous offline edit from another", () => {
    const now = 1_800_000_000_000;
    const recent = now - 86400000;
    const deviceA = env({ steps: [step("s1", "Cleanse", recent - 100)], tombstones: [{ id: "steps:s1", at: recent }] });
    const deviceB = env({ steps: [step("s1", "Cleanse renamed offline", recent - 50)] });
    const ab = mergeEnvelopes(deviceA, deviceB, now);
    const ba = mergeEnvelopes(deviceB, deviceA, now);
    expect(ab.steps).toEqual([]);
    expect(ba.steps).toEqual([]);
    expect(snapshotFingerprint(ab)).toBe(snapshotFingerprint(ba));
    expect(ab.tombstones).toEqual([{ id: "steps:s1", at: recent }]);
  });

  it("concurrent edits to different records from two devices converge to the same state either way", () => {
    const now = 1_800_000_000_000;
    const base = env({ steps: [step("keep", "Cleanse", now - 500)] });
    const deviceA = env({
      steps: [step("keep", "Cleanse", now - 500), step("a", "A edit", now - 100)],
      profile: { name: "A", skinType: "dry", concerns: [], createdAt: 1, updatedAt: now - 100 },
    });
    const deviceB = env({
      steps: [step("keep", "Cleanse", now - 500), step("b", "B edit", now - 90)],
      profile: { name: "B", skinType: "oily", concerns: [], createdAt: 1, updatedAt: now - 90 },
    });
    const ab = mergeEnvelopes(deviceA, deviceB, now);
    const ba = mergeEnvelopes(deviceB, deviceA, now);
    expect(ab.steps.map((s) => s.id)).toEqual(["a", "b", "keep"]);
    expect(ab.profile.name).toBe("B");
    expect(snapshotFingerprint(ab)).toBe(snapshotFingerprint(ba));
    expect(snapshotFingerprint(mergeEnvelopes(base, ab, now))).toBe(snapshotFingerprint(ab));
  });

  it("breaks timestamp ties deterministically regardless of merge order", () => {
    const now = 1_800_000_000_000;
    const a = env({ steps: [step("same", "Alpha", now - 100)] });
    const b = env({ steps: [step("same", "Beta", now - 100)] });
    const ab = mergeEnvelopes(a, b, now);
    const ba = mergeEnvelopes(b, a, now);
    expect(ab.steps[0].name).toBe(ba.steps[0].name);
    expect(snapshotFingerprint(ab)).toBe(snapshotFingerprint(ba));
  });

  it("keeps the newest photo edit along with its matching blob after offline divergence", () => {
    const now = 1_800_000_000_000;
    const a = env({ photos: [photo("p1", now - 200, "old note")], blobs: { "photo:p1": "data:a" } });
    const b = env({ photos: [photo("p1", now - 100, "new note")], blobs: { "photo:p1": "data:b" } });
    const ab = mergeEnvelopes(a, b, now);
    const ba = mergeEnvelopes(b, a, now);
    expect(ab.photos[0].note).toBe("new note");
    expect(ab.blobs["photo:p1"]).toBe("data:b");
    expect(snapshotFingerprint(ab)).toBe(snapshotFingerprint(ba));
  });
});
