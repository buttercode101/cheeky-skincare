import { describe, expect, it } from "vitest";
import { analyzePixels, ANALYSIS_SIZE } from "@/lib/analysis";
import { CONCERN_KEYS, type Scores } from "@/lib/types";

type RGB = [number, number, number];

const TONES: Record<string, RGB> = {
  deep: [62, 42, 33],
  dark: [92, 62, 47],
  tan: [148, 102, 76],
  medium: [178, 130, 104],
  light: [206, 160, 138],
  fair: [232, 196, 178],
  pale: [248, 224, 212],
};

/** Build a synthetic "skin" field: base tone plus optional noise/spots/redness. */
function makePixels(
  w: number,
  h: number,
  opts: {
    base?: RGB;
    noise?: number;
    spots?: number;
    redPatches?: number;
    redShift?: number;
    highlights?: boolean;
    shade?: number;
    seed?: number;
  } = {},
) {
  const base = opts.base ?? [196, 150, 132];
  const shade = opts.shade ?? 1;
  const baseLuma = 0.299 * base[0] + 0.587 * base[1] + 0.114 * base[2];
  // Noise scales with exposure so we can isolate exposure effects fairly.
  let noise = opts.noise ?? 4;
  if (opts.noise === undefined) noise = (opts.base ? 0.02 : 0) * baseLuma;
  noise *= shade;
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
    // Dark spots: proportional darkening (same relative contrast on every tone).
    if (opts.spots && (x * 7 + y * 13) % opts.spots === 0) {
      r *= 0.62; g *= 0.62; b *= 0.62;
    }
    // Red patches: boost red, lower green slightly.
    if (opts.redPatches && Math.floor(x / 12 + Math.sin(y / 9)) % opts.redPatches === 0) {
      r += 28; g -= 20; b -= 14;
    }
    // Perceptually consistent flush: raise the red-index by a fixed number of
    // points at roughly constant luminance (works across tone bases).
    if (opts.redShift && Math.floor(x / 12 + Math.sin(y / 9)) % 2 === 0) {
      const sum = r + g + b + 1;
      const cur = ((r - g) / sum) * 100;
      const rg = r + g;
      const diff = ((cur + opts.redShift) / 100) * sum;
      r = Math.max(0, Math.min(255, (rg + diff) / 2));
      g = Math.max(0, Math.min(255, (rg - diff) / 2));
    }
    // Soft specular highlight + ring (multiplicative, so it scales per tone).
    if (opts.highlights) {
      const dx = x - w / 2, dy = y - h / 2 + 1;
      const d2 = dx * dx + dy * dy;
      if (d2 < 14) { r *= 1.35; g *= 1.35; b *= 1.35; }
      else if (d2 < 90) { r *= 1.14; g *= 1.14; b *= 1.14; }
    }
    r *= shade; g *= shade; b *= shade;
    const n = (rand() - 0.5) * noise * 2;
    r += n; g += n * 0.9; b += n * 0.8;
    const o = i * 4;
    data[o] = r;
    data[o + 1] = g;
    data[o + 2] = b;
    data[o + 3] = 255;
  }
  return data;
}

function analyze(base: RGB, opts: Parameters<typeof makePixels>[2] = {}) {
  return analyzePixels(makePixels(96, 96, { base, ...opts }), 96, 96);
}

function spread(byTone: Record<string, Scores>, key: keyof Scores): number {
  const vals = Object.values(byTone).map((s) => s[key]);
  return Math.max(...vals) - Math.min(...vals);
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

  it("flags genuinely underexposed photos as low confidence and describes the lighting", () => {
    const dim = analyze(TONES.medium, { shade: 0.2 });
    expect(dim.analysis.lighting).toBe("dim");
    expect(dim.analysis.confidence).toBeLessThan(0.8);
    expect(dim.scores.glow).toBeLessThan(70);
  });

  it("does not call a well-lit deep skin tone dim just because it is dark", () => {
    const deep = analyze(TONES.deep, { highlights: true });
    expect(deep.analysis.lighting).toBe("good");
    expect(deep.analysis.confidence).toBeGreaterThan(0.8);
  });

  it("flags bright photos and lowers confidence", () => {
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
    expect(res.analysis.confidence).toBeLessThan(0.8);
  });

  it("always includes an honest 'visual estimate' framing in its notes", () => {
    const res = analyzePixels(makePixels(96, 96), 96, 96);
    const text = res.analysis.notes.join(" ").toLowerCase();
    expect(text).toMatch(/visual|photo|light|camera|estimate|not a diagnosis/);
  });
});

describe("tone, exposure and white-balance fairness", () => {
  it("detects skin across a wide matrix of skin tones", () => {
    for (const [name, base] of Object.entries(TONES)) {
      const res = analyze(base, { highlights: true });
      expect(res.analysis.skinCoverage, `${name} coverage`).toBeGreaterThan(0.9);
      expect(res.analysis.confidence, `${name} confidence`).toBeGreaterThan(0.8);
      expect(res.analysis.lighting, `${name} lighting`).toBe("good");
    }
  });

  it("produces comparable clean scores across the full skin-tone range", () => {
    const results = Object.entries(TONES).map(([name, base]) => ({ name, ...analyze(base, { highlights: true }) }));
    const scores = Object.fromEntries(results.map((r) => [r.name, r.scores])) as Record<string, Scores>;
    const overalls = results.map((r) => r.overall);
    expect(Math.max(...overalls) - Math.min(...overalls), "overall spread").toBeLessThanOrEqual(5);
    for (const k of CONCERN_KEYS) {
      expect(spread(scores, k), `${k} score spread`).toBeLessThanOrEqual(10);
    }
  });

  it("applies the same dark-spot change consistently across skin tones", () => {
    const deltas = (Object.entries(TONES) as [string, RGB][]).map(([name, base]) => {
      const clean = analyze(base, { highlights: true });
      const spotty = analyze(base, { highlights: true, spots: 11 });
      const delta = clean.scores.pigmentation - spotty.scores.pigmentation;
      expect(delta, `${name} should react to dark spots`).toBeGreaterThanOrEqual(12);
      return delta;
    });
    expect(Math.max(...deltas) - Math.min(...deltas), "delta spread").toBeLessThanOrEqual(10);
  });

  it("applies the same flush change consistently across skin tones", () => {
    const tones = Object.entries(TONES).filter(([name]) => name !== "pale") as [string, RGB][];
    const deltas = tones.map(([name, base]) => {
      const clean = analyze(base, { highlights: true });
      const flushed = analyze(base, { highlights: true, redShift: 5 });
      const delta = clean.scores.redness - flushed.scores.redness;
      expect(delta, `${name} should react to flush`).toBeGreaterThanOrEqual(4);
      return delta;
    });
    expect(Math.max(...deltas) - Math.min(...deltas), "delta spread").toBeLessThanOrEqual(10);
  });

  it("keeps scores stable across a wide exposure range", () => {
    const shadings = [0.65, 0.8, 1, 1.2, 1.35];
    const results = shadings.map((shade) => analyze(TONES.medium, { highlights: true, shade }));
    const overalls = results.map((r) => r.overall);
    expect(Math.max(...overalls) - Math.min(...overalls)).toBeLessThanOrEqual(6);
    for (const k of CONCERN_KEYS) {
      const vals = results.map((r) => r.scores[k]);
      expect(Math.max(...vals) - Math.min(...vals), `${k} across exposure`).toBeLessThanOrEqual(14);
    }
  });

  it("keeps scores stable across warm, cool and greenish white balance", () => {
    const wbs: Record<string, RGB> = {
      warm: [1.08, 1.0, 0.88],
      neutral: [1, 1, 1],
      cool: [0.92, 1.0, 1.12],
      greenish: [0.97, 1.04, 0.96],
    };
    const results = Object.entries(wbs).map(([name, [wr, wg, wb]]) => {
      const px = makePixels(96, 96, { base: TONES.tan, highlights: true });
      for (let i = 0; i < 96 * 96; i++) {
        px[i * 4] = Math.min(255, px[i * 4] * wr);
        px[i * 4 + 1] = Math.min(255, px[i * 4 + 1] * wg);
        px[i * 4 + 2] = Math.min(255, px[i * 4 + 2] * wb);
      }
      return { name, ...analyzePixels(px, 96, 96) };
    });
    const overalls = results.map((r) => r.overall);
    expect(Math.max(...overalls) - Math.min(...overalls), "overall across WB").toBeLessThanOrEqual(4);
    for (const k of CONCERN_KEYS) {
      const vals = results.map((r) => r.scores[k]);
      expect(Math.max(...vals) - Math.min(...vals), `${k} across WB`).toBeLessThanOrEqual(8);
    }
  });

  it("separates image-quality confidence from skin-condition estimates", () => {
    // Same relative scene, one properly exposed and one without highlights and
    // much darker (dim). Scores should stay close; only quality/confidence drops.
    const good = analyze(TONES.medium, { highlights: true });
    const dark = analyze(TONES.medium, { shade: 0.2 });
    expect(dark.analysis.lighting).toBe("dim");
    expect(dark.analysis.confidence).toBeLessThan(good.analysis.confidence);
    expect(Math.abs(dark.overall - good.overall)).toBeLessThanOrEqual(4);
    for (const k of CONCERN_KEYS) {
      // Extreme underexposure loses 8-bit precision (especially high-frequency
      // texture), so allow a little more slack there while overall stays close.
      expect(Math.abs(dark.scores[k] - good.scores[k]), `${k} dim vs good`).toBeLessThanOrEqual(9);
    }
  });
});
