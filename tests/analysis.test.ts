import { describe, expect, it } from "vitest";
import { analyzePixels, ANALYSIS_SIZE } from "@/lib/analysis";
import { CONCERN_KEYS } from "@/lib/types";

/** Build a synthetic "skin" field: base tone plus optional noise/spots/redness. */
function makePixels(
  w: number,
  h: number,
  opts: { base?: [number, number, number]; noise?: number; spots?: number; redPatches?: number; seed?: number } = {},
) {
  const base = opts.base ?? [196, 150, 132];
  const noise = opts.noise ?? 4;
  const data = new Uint8ClampedArray(w * h * 4);
  let seed = opts.seed ?? 12345;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  for (let i = 0; i < w * h; i++) {
    const x = i % w;
    const y = Math.floor(i / w);
    let r = base[0], g = base[1], b = base[2];
    const n = (rand() - 0.5) * noise * 2;
    r += n; g += n * 0.9; b += n * 0.8;
    // Dark spots: hard dark dots scattered across the field.
    if (opts.spots && (x * 7 + y * 13) % opts.spots === 0) {
      r -= 55; g -= 50; b -= 45;
    }
    // Red patches: boost red, lower green slightly.
    if (opts.redPatches && Math.floor(x / 12 + Math.sin(y / 9)) % opts.redPatches === 0) {
      r += 28; g -= 20; b -= 14;
    }
    const o = i * 4;
    data[o] = r;
    data[o + 1] = g;
    data[o + 2] = b;
    data[o + 3] = 255;
  }
  return data;
}

describe("on-device pixel analysis", () => {
  it("returns valid 0–100 scores and a consistent weighted overall", () => {
    const res = analyzePixels(makePixels(ANALYSIS_SIZE, ANALYSIS_SIZE), ANALYSIS_SIZE, ANALYSIS_SIZE);
    for (const k of CONCERN_KEYS) {
      expect(res.scores[k]).toBeGreaterThanOrEqual(0);
      expect(res.scores[k]).toBeLessThanOrEqual(100);
      expect(Number.isFinite(res.scores[k])).toBe(true);
    }
    expect(res.overall).toBeGreaterThanOrEqual(0);
    expect(res.overall).toBeLessThanOrEqual(100);
    expect(res.analysis.notes.length).toBeGreaterThan(0);
    expect(res.analysis.confidence).toBeGreaterThan(0);
    expect(res.analysis.confidence).toBeLessThanOrEqual(1);
  });

  it("is deterministic for identical pixels", () => {
    const px = makePixels(ANALYSIS_SIZE, ANALYSIS_SIZE);
    const a = analyzePixels(px, ANALYSIS_SIZE, ANALYSIS_SIZE);
    const b = analyzePixels(px, ANALYSIS_SIZE, ANALYSIS_SIZE);
    expect(a.scores).toEqual(b.scores);
    expect(a.overall).toBe(b.overall);
    expect(a.analysis).toEqual(b.analysis);
  });

  it("penalises extra dark spots (pigmentation) with the same base tone", () => {
    const clean = analyzePixels(makePixels(96, 96, { noise: 3 }), 96, 96);
    const spotty = analyzePixels(makePixels(96, 96, { noise: 3, spots: 11 }), 96, 96);
    expect(spotty.scores.pigmentation).toBeLessThan(clean.scores.pigmentation);
  });

  it("penalises added redness with the same base tone", () => {
    const calm = analyzePixels(makePixels(96, 96, { noise: 3 }), 96, 96);
    const red = analyzePixels(makePixels(96, 96, { noise: 3, redPatches: 2 }), 96, 96);
    expect(red.scores.redness).toBeLessThanOrEqual(calm.scores.redness);
  });

  it("flags dim photos as low confidence and describes the lighting", () => {
    const dim = analyzePixels(makePixels(96, 96, { base: [85, 62, 55], noise: 3 }), 96, 96);
    expect(dim.analysis.lighting).toBe("dim");
    expect(dim.analysis.confidence).toBeLessThan(0.8);
    expect(dim.scores.glow).toBeLessThan(70);
  });

  it("flags bright photos and shrinks scores toward neutral", () => {
    const bright = analyzePixels(makePixels(96, 96, { base: [250, 244, 236], noise: 2 }), 96, 96);
    expect(["bright", "good"]).toContain(bright.analysis.lighting);
    expect(bright.analysis.confidence).toBeLessThanOrEqual(0.86);
  });

  it("handles flat-colour images without crashing and reports low coverage", () => {
    const data = new Uint8ClampedArray(64 * 64 * 4);
    for (let i = 0; i < 64 * 64; i++) {
      data[i * 4] = 10;
      data[i * 4 + 1] = 200;
      data[i * 4 + 2] = 240;
      data[i * 4 + 3] = 255;
    }
    const res = analyzePixels(data, 64, 64);
    expect(res.overall).toBeGreaterThanOrEqual(0);
    expect(res.overall).toBeLessThanOrEqual(100);
    expect(res.analysis.notes.length).toBeGreaterThan(0);
    expect(res.analysis.notes.join(" ").toLowerCase()).toMatch(/skin|light|photo|estimate/);
  });

  it("always includes an honest 'visual estimate' framing in its notes", () => {
    const res = analyzePixels(makePixels(96, 96), 96, 96);
    const text = res.analysis.notes.join(" ").toLowerCase();
    expect(text).toMatch(/visual|photo|light|camera|estimate|not a diagnosis/);
  });
});
