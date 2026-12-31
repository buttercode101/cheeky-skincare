import { describe, expect, it } from "vitest";
import { buildBackup, buildCsv, trendSummary, validateEnvelope, type ReportInput } from "@/lib/export";
import type { FeelingLog, PhotoEntry, Product, Profile, RoutineLog, RoutineStep, SyncEnvelope } from "@/lib/types";

const profile: Profile = { name: "Sam", skinType: "dry", concerns: ["redness"], createdAt: 10, updatedAt: 20 };

function photo(overrides: Partial<PhotoEntry> = {}): PhotoEntry {
  return {
    id: "photo-1",
    createdAt: 1_000_000,
    dateKey: "2026-12-01",
    thumb: "data:image/jpeg;base64,AAAA",
    width: 1280,
    height: 960,
    scores: { glow: 70, redness: 60, pigmentation: 65, texture: 72, pores: 68, breakouts: 75 },
    overall: 68,
    analysis: { lighting: "good", confidence: 0.86, skinCoverage: 0.6, raw: { meanLuma: 150, redness: 12, spotDensity: 0.02, texture: 4, darkDotDensity: 0.01, rednessBlobs: 1 }, notes: ["Looks fine."] },
    updatedAt: 1_000_000,
    ...overrides,
  };
}

const product: Product = {
  id: "prod-1",
  name: "Gentle Cleanser",
  brand: "TestBrand",
  category: "cleanser",
  ingredientsText: "Aqua, Glycerin, Niacinamide",
  barcode: "1234567890123",
  source: "manual",
  createdAt: 10,
  updatedAt: 10,
};

const steps: RoutineStep[] = [
  { id: "s1", period: "AM", name: "Cleanse", category: "cleanse", days: [0, 1, 2, 3, 4, 5, 6], createdAt: 1, updatedAt: 1 },
  { id: "s2", period: "PM", name: "Moisturise", category: "moisturize", days: [0, 1, 2, 3, 4, 5, 6], createdAt: 1, updatedAt: 1 },
];

const logs: Record<string, RoutineLog> = {
  "2026-12-01": { dateKey: "2026-12-01", am: { s1: 5 }, pm: {}, updatedAt: 5 },
  "2026-12-02": { dateKey: "2026-12-02", am: { s1: 6 }, pm: { s2: 7 }, updatedAt: 7 },
};

const feelings: FeelingLog[] = [{ dateKey: "2026-12-01", mood: 4, note: "Calm, a bit dry, \"glowy\"", updatedAt: 5 }];

const input: ReportInput = {
  profile,
  photos: [
    photo(),
    photo({
      id: "photo-2",
      dateKey: "2026-12-15",
      createdAt: 2_000_000_000_000 / 1000, // far enough later for trend baseline
      overall: 78,
      scores: { glow: 80, redness: 72, pigmentation: 70, texture: 78, pores: 74, breakouts: 80 },
      updatedAt: 2_000_000_000_000 / 1000,
    }),
  ],
  products: [product],
  steps,
  logs,
  feelings,
  exportedAt: 1_700_000_000_000,
};

describe("CSV export", () => {
  it("produces a BOM-prefixed CSV with daily and shelf sections", () => {
    const csv = buildCsv(input);
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv).toContain("date,photo_overall,glow,calm,even_tone,smoothness,pores,clear_spots");
    expect(csv).toContain("2026-12-01");
    expect(csv).toContain("2026-12-02");
    expect(csv).toContain("saved_product,brand,category");
    expect(csv).toContain("Gentle Cleanser");
    expect(csv).toContain("TestBrand");
  });

  it("escapes commas and quotes inside notes", () => {
    const csv = buildCsv(input);
    expect(csv).toContain('"Calm, a bit dry, ""glowy"""');
  });

  it("includes routine tick counts and scores per day", () => {
    const csv = buildCsv(input);
    const lines = csv.replace(/^\uFEFF/, "").split("\r\n");
    const d1 = lines.find((l) => l.startsWith("date,"))!;
    expect(d1).toBeTruthy();
    const row = lines.find((l) => l.startsWith("2026-12-02"));
    expect(row).toBeTruthy();
    // 1 of 1 AM step and 1 of 1 PM step ticked on 2 Dec
    expect(row).toMatch(/,1,1,1,1,/);
  });

  it("handles an empty data set without throwing", () => {
    const csv = buildCsv({ ...input, photos: [], logs: {}, feelings: [], products: [], steps: [] });
    expect(csv).toContain("date,photo_overall");
    expect(csv.length).toBeGreaterThan(20);
  });
});

describe("JSON backup and restore validation", () => {
  it("builds a backup envelope with blobs and round-trips through validateEnvelope", () => {
    const backup = buildBackup(input, { "photo:photo-1": "data:image/jpeg;base64,AAAA" });
    expect(backup.version).toBe(1);
    expect(backup.photos).toHaveLength(2);
    expect(backup.routineLogs).toHaveLength(2);
    expect(backup.feelings).toHaveLength(1);
    expect(backup.blobs["photo:photo-1"]).toBeTruthy();

    const restored = validateEnvelope(JSON.parse(JSON.stringify(backup)));
    expect(restored).toEqual(backup);
  });

  it("rejects non-Cheeky or unsupported files with clear messages", () => {
    expect(() => validateEnvelope(null)).toThrow(/Cheeky backup/i);
    expect(() => validateEnvelope("hello")).toThrow(/Cheeky backup/i);
    expect(() => validateEnvelope({ version: 2 })).toThrow(/different version/i);
    expect(() => validateEnvelope({ version: 1, photos: "nope" })).not.toThrow();
  });

  it("filters malformed records instead of trusting the file", () => {
    const env = validateEnvelope({
      version: 1,
      photos: [{ id: "ok", scores: { glow: 1 } }, { id: 5 }, null, { scores: {} }],
      products: [{ id: "p" }, { name: "no id" }],
      steps: [{ id: "s" }, "junk"],
      routineLogs: [{ dateKey: "2026-01-01" }, {}],
      feelings: [{ dateKey: "2026-01-01", mood: 5 }, { mood: 3 }],
      tombstones: [{ id: "photos:x", at: 1 }],
    });
    expect(env.photos).toHaveLength(1);
    expect(env.products).toHaveLength(1);
    expect(env.steps).toHaveLength(1);
    expect(env.routineLogs).toHaveLength(1);
    expect(env.feelings).toHaveLength(1);
    expect(env.profile.name).toBe("");
  });
});

describe("trend summary", () => {
  it("returns null delta with fewer than two photos", () => {
    expect(trendSummary([]).overallDelta).toBeNull();
    expect(trendSummary([photo()]).overallDelta).toBeNull();
    expect(trendSummary([photo()]).perConcern).toEqual([]);
  });

  it("compares the latest photo against an early baseline", () => {
    const t = trendSummary(input.photos);
    expect(t.overallDelta).toBe(10);
    expect(t.perConcern).toHaveLength(6);
    const glow = t.perConcern.find((c) => c.key === "glow");
    expect(glow?.delta).toBe(10);
    expect(glow?.label).toBe("Glow");
    const redness = t.perConcern.find((c) => c.key === "redness");
    expect(redness?.delta).toBe(12);
  });

  it("respects ordering regardless of input order", () => {
    const reversed = [...input.photos].reverse();
    expect(trendSummary(reversed).overallDelta).toBe(10);
  });
});
