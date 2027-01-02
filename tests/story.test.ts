import { describe, expect, it } from "vitest";
import { buildShelf, shelfHeadline } from "@/lib/shelf";
import { buildProgressStory } from "@/lib/story";
import type { FeelingLog, PhotoEntry, Product, RoutineLog, RoutineStep } from "@/lib/types";

function photo(id: string, dateKey: string, overall: number, createdAt: number, note?: string, confidence = 0.85): PhotoEntry {
  return {
    id,
    createdAt,
    dateKey,
    thumb: "data:x",
    width: 10,
    height: 10,
    scores: { glow: overall, redness: overall, pigmentation: overall, texture: overall, pores: overall, breakouts: overall },
    overall,
    analysis: {
      lighting: "good",
      confidence,
      skinCoverage: 0.5,
      raw: { meanLuma: 150, redness: 12, spotDensity: 0.02, texture: 4, darkDotDensity: 0.01, rednessBlobs: 1 },
      notes: [],
    },
    note,
    updatedAt: createdAt,
  };
}

function product(partial: Partial<Product> & { id: string; name: string }): Product {
  return {
    brand: "Brand",
    category: "treatment",
    ingredientsText: "Aqua, Glycerin",
    source: "manual",
    createdAt: 1000,
    updatedAt: 1000,
    ...partial,
  };
}

function step(partial: Partial<RoutineStep> & { id: string; name: string }): RoutineStep {
  return {
    period: "PM",
    category: "treat",
    days: [0, 1, 2, 3, 4, 5, 6],
    createdAt: 1000,
    updatedAt: 1000,
    ...partial,
  };
}

describe("shelf status and reasons", () => {
  it("treats routine-linked products as using and explicit statuses as authoritative", () => {
    const products = [
      product({ id: "p1", name: "Night serum", shelfStatus: "using", statusNote: "every night" }),
      product({ id: "p2", name: "Acid toner", shelfStatus: "stopped", statusNote: "felt stingy" }),
      product({ id: "p3", name: "Linked moisturiser" }),
      product({ id: "p4", name: "Shelf ornament", shelfStatus: "finished" }),
    ];
    const steps = [step({ id: "s1", name: "Night serum", productId: "p3" })];
    const shelf = buildShelf(products, steps);
    const byId = Object.fromEntries(shelf.entries.map((e) => [e.product.id, e]));
    expect(byId.p1.label).toBe("Using");
    expect(byId.p1.reason).toBe("every night");
    expect(byId.p2.label).toBe("Stopped");
    expect(byId.p2.reason).toBe("felt stingy");
    // No explicit status but linked to a routine step -> inferred as using.
    expect(byId.p3.status).toBe("using");
    expect(byId.p3.inRoutine).toBe(true);
    expect(byId.p4.status).toBe("finished");
    expect(shelf.counts).toMatchObject({ using: 2, stopped: 1, finished: 1 });
    expect(shelf.stopped.map((e) => e.product.id).sort()).toEqual(["p2", "p4"]);
    expect(shelfHeadline(shelf)).toMatch(/2 using/);
    expect(shelfHeadline(shelf)).toMatch(/1 stopped/);
    expect(shelfHeadline(buildShelf([], []))).toMatch(/Nothing saved/i);
  });
});

describe("connected progress story", () => {
  const baseSteps: RoutineStep[] = [step({ id: "s1", name: "Cleanse", category: "cleanse", period: "AM", createdAt: 1000, updatedAt: 1000 })];
  const baseLogs: Record<string, RoutineLog> = {
    "2026-01-10": { dateKey: "2026-01-10", am: { s1: 1 }, pm: {}, updatedAt: 1000 },
  };
  const baseFeeling: FeelingLog = { dateKey: "2026-01-10", mood: 4, note: "skin felt calm", updatedAt: 1100 };

  it("puts check-ins, routine changes, shelf changes and mood notes on one chronological timeline", () => {
    const photos = [
      photo("p1", "2026-01-01", 60, 1000, "starting point"),
      photo("p2", "2026-01-15", 68, 2000, "feeling good"),
    ];
    const products = [product({ id: "pr1", name: "New serum", createdAt: 1500, updatedAt: 1800, shelfStatus: "stopped", statusNote: "irritated", statusUpdatedAt: 1800 })];
    const steps = [...baseSteps, step({ id: "s2", name: "Retinol", createdAt: 1400, updatedAt: 1400 })];
    const story = buildProgressStory({
      photos,
      products,
      steps,
      logs: baseLogs,
      feelings: [baseFeeling],
      today: "2026-01-20",
    });
    const types = new Set(story.events.map((e) => e.type));
    expect(types).toEqual(new Set(["checkin", "routine", "product", "mood"]));
    // Newest first
    for (let i = 1; i < story.events.length; i++) {
      expect(story.events[i - 1].at).toBeGreaterThanOrEqual(story.events[i].at);
    }
    const statusEvent = story.events.find((e) => e.id.startsWith("product:pr1:status"));
    expect(statusEvent?.detail).toContain("New serum");
    expect(statusEvent?.detail).toContain("irritated");
    expect(statusEvent?.tone).toBe("watch");
    expect(story.events.find((e) => e.id === "photo:p1")?.detail).toContain("starting point");
    expect(story.events.find((e) => e.type === "mood")?.detail).toContain("skin felt calm");
  });

  it("summarises threads without causal claims", () => {
    const photos = [
      photo("p1", "2026-01-01", 60, 1000),
      photo("p2", "2026-01-15", 68, 2000),
    ];
    const story = buildProgressStory({
      photos,
      products: [product({ id: "pr1", name: "New serum", createdAt: 1500, updatedAt: 1800, shelfStatus: "stopped", statusNote: "irritated", statusUpdatedAt: 1800 })],
      steps: baseSteps,
      logs: baseLogs,
      feelings: [baseFeeling],
      today: "2026-01-20",
    });
    const byId = Object.fromEntries(story.threads.map((t) => [t.id, t]));
    expect(byId.checkins.text).toMatch(/2 check-ins/);
    expect(byId.checkins.text).toMatch(/not proof/i);
    expect(byId.routine.text).toMatch(/scheduled steps ticked/);
    expect(byId.shelf.text).toMatch(/stopped/i);
    expect(byId.shelf.text).toMatch(/irritated/);
    expect(byId.notes.text).toMatch(/mood day/i);
    // Timing connections explicitly say they're not evidence of cause.
    expect(story.connections.length).toBeGreaterThan(0);
    for (const c of story.connections) {
      expect(c).toMatch(/timing, not evidence/i);
    }
    // Never makes causal claims.
    for (const t of story.threads) {
      expect(t.text).not.toMatch(/caused|because of|made your skin|keep doing that/i);
    }
    for (const c of story.connections) expect(c).not.toMatch(/caused by|because of/i);
  });

  it("handles an empty account gracefully", () => {
    const story = buildProgressStory({ photos: [], products: [], steps: [], logs: {}, feelings: [], today: "2026-01-20" });
    expect(story.events).toEqual([]);
    expect(story.threads).toHaveLength(4);
    expect(story.connections).toEqual([]);
    expect(story.shelf.entries).toEqual([]);
    for (const t of story.threads) expect(t.text.length).toBeGreaterThan(5);
  });

  it("connects a change to the next check-in within 14 days only, as timing", () => {
    const at = (d: string) => new Date(`${d}T12:00:00`).getTime();
    const photos = [photo("p1", "2026-01-25", 70, at("2026-01-25"))];
    const steps = [step({ id: "s-late", name: "New acid", createdAt: at("2026-01-01"), updatedAt: at("2026-01-01") })];
    // 24 days later -> too far, no connection
    const far = buildProgressStory({ photos, products: [], steps, logs: {}, feelings: [], today: "2026-02-01" });
    expect(far.connections).toEqual([]);
    const near = buildProgressStory({
      photos: [photo("p2", "2026-01-05", 65, at("2026-01-05")), photo("p3", "2026-01-12", 70, at("2026-01-12"))],
      products: [product({ id: "pr", name: "Serum", createdAt: at("2026-01-10"), updatedAt: at("2026-01-10") })],
      steps: [],
      logs: {},
      feelings: [],
      today: "2026-02-01",
    });
    expect(near.connections).toHaveLength(1);
    expect(near.connections[0]).toMatch(/Serum/i);
    expect(near.connections[0]).toMatch(/2 days later/);
    expect(near.connections[0]).toMatch(/timing, not evidence/i);
  });
});
