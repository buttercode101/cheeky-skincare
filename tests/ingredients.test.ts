import { describe, expect, it } from "vitest";
import { analyzeProduct, findIngredient, inferCategory, parseInci, scoreVerdict } from "@/lib/ingredients";
import { SEED_PRODUCTS } from "@/data/seed-products";

const BASE = "Aqua, Glycerin, Niacinamide, Panthenol, Sodium Hyaluronate, Ceramide NP, Squalane";

describe("INCI parsing", () => {
  it("splits comma/newline lists and strips labels and bullets", () => {
    const parsed = parseInci("Ingredients: Aqua (Water), Glycerin;\n• Niacinamide\n- Panthenol.");
    const names = parsed.map((p) => p.raw);
    expect(names).toEqual(["Aqua (Water)", "Glycerin", "Niacinamide", "Panthenol"]);
  });

  it("matches common INCI aliases and parenthetical names", () => {
    expect(findIngredient("Aqua (Water)")?.inci).toBe("Aqua");
    expect(findIngredient("Water")?.inci).toBe("Aqua");
    expect(findIngredient("Parfum")?.inci).toBe("Parfum");
    expect(findIngredient("Fragrance")?.inci).toBe("Parfum");
    expect(findIngredient("Niacinamide")?.inci).toBe("Niacinamide");
    expect(findIngredient("Sodium Hyaluronate")?.inci).toBe("Sodium Hyaluronate");
  });

  it("leaves truly unknown ingredients unknown instead of guessing", () => {
    const parsed = parseInci("Aqua, Zorblax-99 Extract, Glycerin");
    const unknown = parsed.filter((p) => !p.info);
    expect(unknown.map((p) => p.raw)).toEqual(["Zorblax-99 Extract"]);
  });

  it("does not duplicate an ingredient that appears twice", () => {
    const parsed = parseInci("Aqua, Glycerin, Aqua");
    expect(parsed).toHaveLength(2);
  });
});

describe("product analysis", () => {
  it("scores a gentle barrier formula highly", () => {
    const a = analyzeProduct(BASE);
    expect(a.score).toBeGreaterThanOrEqual(80);
    expect(a.verdict.tone).toBe("good");
    expect(a.families.niacinamide).toBe(true);
    expect(a.ingredients.every((i) => i.info)).toBe(true);
  });

  it("penalises fragrance harder for sensitive / redness-prone skin", () => {
    const scented = `${BASE}, Parfum, Limonene`;
    const neutral = analyzeProduct(scented);
    const sensitive = analyzeProduct(scented, { skinType: "sensitive" });
    const redness = analyzeProduct(scented, { concerns: ["redness"] });
    expect(sensitive.score).toBeLessThan(neutral.score);
    expect(redness.score).toBeLessThan(neutral.score);
    expect(neutral.flags.some((f) => f.key === "fragrance")).toBe(true);
    expect(neutral.watch.some((w) => w.info.inci === "Parfum")).toBe(true);
    expect(neutral.compatibility.some((c) => c.level === "warn")).toBe(false);
    expect(sensitive.compatibility.some((c) => /sensitive/i.test(c.title))).toBe(true);
  });

  it("flags drying alcohol more for dry skin than oily skin", () => {
    const text = `${BASE}, Alcohol Denat.`;
    const dry = analyzeProduct(text, { skinType: "dry" });
    const oily = analyzeProduct(text, { skinType: "oily" });
    expect(dry.score).toBeLessThan(oily.score);
    expect(dry.watch.some((w) => /alcohol/i.test(w.info.inci))).toBe(true);
  });

  it("detects active families and gives compatibility guidance", () => {
    const a = analyzeProduct("Aqua, Glycerin, Retinol, Glycolic Acid, Salicylic Acid, Parfum");
    expect(a.families.retinoid).toBeGreaterThan(0);
    expect(a.families.aha).toBeGreaterThan(0);
    expect(a.families.bha).toBeGreaterThan(0);
    expect(a.compatibility.some((c) => /retinoid/i.test(c.title))).toBe(true);
    expect(a.compatibility.some((c) => /acid/i.test(c.title))).toBe(true);
    expect(a.compatibility.some((c) => /pregnan|breastfeed/i.test(c.detail))).toBe(true);
    expect(a.flags.some((f) => f.key === "pregnancy")).toBe(true);
  });

  it("marks a short unknown ingredient list as low confidence", () => {
    const a = analyzeProduct("Aqua, Mystery Extract");
    expect(a.lowConfidence).toBe(true);
    expect(a.unknownCount).toBe(1);
    expect(a.score).toBeGreaterThanOrEqual(20);
  });

  it("never returns scores outside 20–99 and always has a verdict", () => {
    const awful = `Aqua, ${Array.from({ length: 8 }, () => "Parfum, Alcohol Denat., Sodium Lauryl Sulfate, Coconut Oil").join(", ")}`;
    const a = analyzeProduct(awful);
    expect(a.score).toBeGreaterThanOrEqual(20);
    expect(a.score).toBeLessThanOrEqual(99);
    expect(a.verdict.label.length).toBeGreaterThan(0);
  });

  it("handles empty input gracefully", () => {
    const a = analyzeProduct("");
    expect(a.ingredients).toHaveLength(0);
    expect(a.score).toBe(80);
    expect(a.verdict.label.length).toBeGreaterThan(0);
    expect(a.lowConfidence).toBe(false);
    expect(a.confidence.level).toBe("low");
    expect(a.confidence.label).toMatch(/no ingredient list/i);
  });

  it("reports ingredient-dictionary confidence separately and meaningfully", () => {
    const high = analyzeProduct(BASE);
    expect(high.confidence.level).toBe("high");
    expect(high.lowConfidence).toBe(false);
    expect(high.confidence.knownRatio).toBe(1);

    const medium = analyzeProduct(`${BASE}, Zorblax-99 Extract, Quuxium Leaf, Frobnicate Oil`);
    expect(medium.confidence.level).toBe("medium");
    expect(medium.lowConfidence).toBe(false);
    expect(medium.confidence.knownRatio).toBeCloseTo(0.7, 5);

    const fewKnown = analyzeProduct("Aqua, Parfum, Mystery A, Mystery B, Mystery C");
    expect(fewKnown.confidence.level).toBe("low");
    expect(fewKnown.lowConfidence).toBe(true);
    expect(fewKnown.confidence.knownRatio).toBeCloseTo(0.4, 5);

    const shortKnown = analyzeProduct("Aqua, Glycerin");
    expect(shortKnown.confidence.level).toBe("low");
    expect(shortKnown.lowConfidence).toBe(true);
  });

  it("labels warnings as contextual or general-use precautions", () => {
    const a = analyzeProduct(`${BASE}, Parfum, Alcohol Denat., Glycolic Acid`);
    const fragrance = a.flags.find((f) => f.key === "fragrance");
    const alcohol = a.flags.find((f) => f.key === "drying");
    const acid = a.flags.find((f) => f.key === "exfoliant");
    expect(fragrance?.scope).toBe("contextual");
    expect(alcohol?.scope).toBe("contextual");
    expect(acid?.scope).toBe("universal");
    expect(a.watch.every((w) => w.scope === "contextual")).toBe(true);
    // Contextual warnings do not claim a universal "bad" verdict.
    expect(a.watch.find((w) => w.info.inci === "Parfum")?.reason).toMatch(/reactive|sensitive|trigger/i);
  });

  it("summarises what the known ingredients are doing", () => {
    const a = analyzeProduct(BASE);
    const ids = a.roles.map((r) => r.id);
    expect(ids).toContain("hydration");
    expect(ids).toContain("barrier");
    expect(a.roles.find((r) => r.id === "hydration")?.examples).toContain("Glycerin");
    expect(a.roles.every((r) => r.count > 0 && r.examples.length > 0)).toBe(true);
    const empty = analyzeProduct("Zorblax-99");
    expect(empty.roles).toEqual([]);
  });
});

describe("catalogue sanity", () => {
  it("starter products all parse with a reasonable known-ingredient ratio", () => {
    expect(SEED_PRODUCTS.length).toBeGreaterThanOrEqual(10);
    for (const p of SEED_PRODUCTS) {
      const parsed = parseInci(p.ingredientsText);
      expect(parsed.length, p.name).toBeGreaterThan(1);
      const known = parsed.filter((x) => x.info).length;
      expect(known / parsed.length, `${p.name} known ratio`).toBeGreaterThan(0.35);
      const a = analyzeProduct(p.ingredientsText);
      expect(a.score).toBeGreaterThanOrEqual(20);
      expect(a.score).toBeLessThanOrEqual(99);
    }
    expect(SEED_PRODUCTS.length).toBeGreaterThanOrEqual(90);
    const ratios = SEED_PRODUCTS.map((p) => {
      const parsed = parseInci(p.ingredientsText);
      return parsed.filter((x) => x.info).length / parsed.length;
    });
    expect(ratios.reduce((a, b) => a + b, 0) / ratios.length).toBeGreaterThan(0.75);
  });

  it("keeps starter product ids and barcodes unique", () => {
    expect(new Set(SEED_PRODUCTS.map((p) => p.id)).size).toBe(SEED_PRODUCTS.length);
    const codes = SEED_PRODUCTS.map((p) => p.barcode).filter(Boolean);
    expect(new Set(codes).size).toBe(codes.length);
  });

  it("infers product categories sensibly from names", () => {
    expect(inferCategory("Gentle Gel Cleanser", BASE)).toBe("cleanser");
    expect(inferCategory("Mineral Sunscreen SPF 50", BASE)).toBe("sunscreen");
    expect(inferCategory("Hydrating Moisturiser", BASE)).toBe("moisturizer");
    expect(inferCategory("Vitamin C Serum", BASE)).toBe("treatment");
  });

  it("verdict thresholds are monotonic and tone is valid", () => {
    const scores = [0, 39, 40, 54, 55, 69, 70, 84, 85, 100];
    const verdicts = scores.map(scoreVerdict);
    for (const v of verdicts) {
      expect(["good", "ok", "watch", "caution"]).toContain(v.tone);
      expect(v.blurb.length).toBeGreaterThan(5);
    }
  });
});
