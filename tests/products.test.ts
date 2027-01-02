import { describe, expect, it } from "vitest";
import { searchSeedCatalog, seedCandidates } from "@/lib/products";

describe("starter catalogue search", () => {
  it("returns the whole catalogue for an empty query", () => {
    expect(seedCandidates().length).toBeGreaterThanOrEqual(90);
    expect(searchSeedCatalog("").length).toBe(seedCandidates().length);
  });

  it("puts the canonical CeraVe cleanser first for a two-brand query", () => {
    const results = searchSeedCatalog("CeraVe Foaming");
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].name).toBe("Foaming Facial Cleanser");
    expect(results[0].brand).toBe("CeraVe");
  });

  it("folds case, accents and British spellings", () => {
    expect(searchSeedCatalog("cerave").length).toBeGreaterThanOrEqual(8);
    expect(searchSeedCatalog("avene").some((c) => /Avène/i.test(c.brand))).toBe(true);
    expect(searchSeedCatalog("moisturiser").length).toBeGreaterThanOrEqual(10);
  });

  it("keeps multi-word brand queries focused", () => {
    const ordinary = searchSeedCatalog("The Ordinary");
    expect(ordinary.length).toBeGreaterThanOrEqual(5);
    expect(ordinary.every((c) => c.brand === "The Ordinary")).toBe(true);
  });

  it("finds products by INCI and routine synonyms", () => {
    const bha = searchSeedCatalog("BHA");
    expect(bha.some((c) => /BHA/i.test(c.name))).toBe(true);
    expect(bha.length).toBeGreaterThanOrEqual(5);
    expect(searchSeedCatalog("salicylic").length).toBeGreaterThanOrEqual(5);
    expect(searchSeedCatalog("vitamin c").length).toBeGreaterThanOrEqual(3);
    expect(searchSeedCatalog("niacinamide").length).toBeGreaterThanOrEqual(5);
  });

  it("returns nothing when no product matches", () => {
    expect(searchSeedCatalog("zzzzqqq")).toEqual([]);
  });
});
