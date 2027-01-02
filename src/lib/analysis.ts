import type { ConcernKey, Lighting, PhotoAnalysis, Scores } from "./types";
import { CONCERN_KEYS } from "./types";

/**
 * On-device "visual estimate" analysis.
 *
 * Everything here runs in the browser on a small centre-cropped copy of the photo.
 * It is intentionally a set of relative colour/texture signals, NOT a diagnostic
 * model and NOT a skin-tone or skin-health measurement:
 *  - higher score = calmer / clearer / more even *in this photo* (so improvements go up)
 *  - contrast, colour variation and highlight signals are measured relative to the
 *    photo's own skin pixels, not against absolute brightness targets, so a darker
 *    or lighter base tone should produce comparable scores in comparable light
 *  - image-quality confidence (lighting, exposure, coverage) is reported separately
 *    and does not alter the scores themselves
 *
 * It still depends on lighting, angle, camera processing and white balance. Compare
 * photos taken in similar conditions over weeks, not one-off numbers.
 *
 * The pure pixel function is exported for unit tests; see tests/analysis.test.ts for
 * the synthetic skin-tone / exposure / white-balance validation matrix.
 */

export const ANALYSIS_SIZE = 192;
const WEIGHTS: Record<ConcernKey, number> = {
  glow: 0.2,
  redness: 0.2,
  pigmentation: 0.2,
  texture: 0.16,
  pores: 0.12,
  breakouts: 0.12,
};

const clamp = (v: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, v));

function boxBlur(src: Float32Array, w: number, h: number, r: number): Float32Array {
  // Separable box blur using running sums (edges clamp to the nearest border).
  const tmp = new Float32Array(w * h);
  const out = new Float32Array(w * h);
  const win = r * 2 + 1;
  for (let y = 0; y < h; y++) {
    let sum = 0;
    for (let x = -r; x <= r; x++) sum += src[y * w + clampInt(x, 0, w - 1)];
    for (let x = 0; x < w; x++) {
      tmp[y * w + x] = sum / win;
      const add = src[y * w + clampInt(x + r + 1, 0, w - 1)];
      const sub = src[y * w + clampInt(x - r, 0, w - 1)];
      sum += add - sub;
    }
  }
  for (let x = 0; x < w; x++) {
    let sum = 0;
    for (let y = -r; y <= r; y++) sum += tmp[clampInt(y, 0, h - 1) * w + x];
    for (let y = 0; y < h; y++) {
      out[y * w + x] = sum / win;
      const add = tmp[clampInt(y + r + 1, 0, h - 1) * w + x];
      const sub = tmp[clampInt(y - r, 0, h - 1) * w + x];
      sum += add - sub;
    }
  }
  return out;
}

function clampInt(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function percentile(sorted: Float32Array, p: number): number {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.round((sorted.length - 1) * p)));
  return sorted[idx];
}

export interface PixelAnalysisResult {
  scores: Scores;
  overall: number;
  analysis: PhotoAnalysis;
}

export function analyzePixels(data: Uint8ClampedArray | number[], w: number, h: number): PixelAnalysisResult {
  const n = w * h;
  const Y = new Float32Array(n);
  const red = new Float32Array(n); // (R - G) / (R + G + B) * 100 — a local redness ratio
  const skin = new Uint8Array(n);
  let skinCount = 0;

  for (let i = 0; i < n; i++) {
    const R = data[i * 4];
    const G = data[i * 4 + 1];
    const B = data[i * 4 + 2];
    const y = 0.299 * R + 0.587 * G + 0.114 * B;
    Y[i] = y;
    red[i] = ((R - G) / (R + G + B + 1)) * 100;
    // Skin detection via YCbCr chroma rather than fixed RGB ratios. This holds
    // across a broad range of skin tones and tolerates warm/cool white balance.
    const cb = 128 - 0.168736 * R - 0.331264 * G + 0.5 * B;
    const cr = 128 + 0.5 * R - 0.418688 * G - 0.081312 * B;
    const isSkin =
      y > 18 &&
      cr >= 129 &&
      cr <= 190 &&
      cb >= 60 &&
      cb <= 142 &&
      R >= G * 0.82 &&
      R >= B * 0.82;
    if (isSkin) {
      skin[i] = 1;
      skinCount++;
    }
  }

  // Fall back to the whole crop if the skin mask found almost nothing (so the
  // UI can still show a degraded read, flagged as low confidence).
  const useAll = skinCount < n * 0.08;
  const mask = useAll ? new Uint8Array(n).fill(1) : skin;
  const count = useAll ? n : skinCount;
  const coverage = skinCount / n;

  // Tone/exposure-relative statistics over the masked skin pixels.
  let sumY = 0;
  let sumY2 = 0;
  let clippedHi = 0;
  const ySamples = new Float32Array(count);
  const redSamples = new Float32Array(count);
  let s = 0;
  for (let i = 0; i < n; i++) {
    if (!mask[i]) continue;
    const y = Y[i];
    sumY += y;
    sumY2 += y * y;
    if (y >= 250) clippedHi++;
    ySamples[s] = y;
    redSamples[s] = red[i];
    s++;
  }
  const meanY = sumY / Math.max(1, count);
  const variance = Math.max(0, sumY2 / Math.max(1, count) - meanY * meanY);
  const stdY = Math.sqrt(variance);
  ySamples.sort();
  redSamples.sort();
  const p50 = percentile(ySamples, 0.5);
  const p98 = percentile(ySamples, 0.98);
  // Everything luminance-relative is divided by this (clamped) mid-tone so
  // dark and light skin get comparable contrast measurements.
  const baseY = Math.max(24, p50);
  const redMedian = percentile(redSamples, 0.5);
  const clippedFrac = clippedHi / Math.max(1, count);
  // Fraction of skin pixels with a clear highlight above the mid-tone. A dim
  // photo (of any skin tone) has a low mid-tone and no highlights to read.
  let hiToneCount = 0;
  const hiToneCut = p50 * 1.15;
  for (let i = count - 1; i >= 0 && ySamples[i] > hiToneCut; i--) hiToneCount++;
  const hiToneFrac = hiToneCount / Math.max(1, count);

  // ── Image quality (kept separate from the scores) ─────────────────────────
  // Exposure judgement looks at clipping, highlights and the image's own
  // histogram, not an absolute brightness target that penalises darker skin.
  let lighting: Lighting = "good";
  if (meanY > 235 || clippedFrac > 0.25) lighting = "bright";
  // Only call a photo "dim" when the signal itself is very low. Moderately
  // low average luminance is normal for deeper skin tones in good light, so
  // it must not be treated as an exposure problem.
  else if (meanY < 42 || (meanY < 60 && hiToneFrac < 0.001 && stdY / Math.max(1, meanY) < 0.05)) lighting = "dim";
  else if (meanY > 0 && stdY / meanY > 0.42) lighting = "uneven";
  let confidence = lighting === "good" ? 0.88 : lighting === "uneven" ? 0.64 : lighting === "dim" ? 0.6 : 0.58;
  if (coverage < 0.25) confidence *= 0.78;
  confidence = Math.round(confidence * 100) / 100;

  // ── 1. Redness / calm (relative to your own skin in the photo) ───────────
  const redSmooth = boxBlur(red, w, h, 1);
  const redLocal = boxBlur(redSmooth, w, h, 6);
  const redBroad = boxBlur(redSmooth, w, h, 10);
  let chromaVar = 0;
  let broadVar = 0;
  let hotCount = 0;
  for (let i = 0; i < n; i++) {
    if (!mask[i]) continue;
    const dev = redSmooth[i] - redMedian;
    const broad = redBroad[i] - redMedian;
    const fine = redSmooth[i] - redBroad[i];
    broadVar += broad * broad;
    chromaVar += fine * fine;
    if (redSmooth[i] - redLocal[i] > 2.1) hotCount++;
  }
  const chromaStd = Math.sqrt(chromaVar / Math.max(1, count));
  const broadStd = Math.sqrt(broadVar / Math.max(1, count));
  const hotFrac = hotCount / Math.max(1, count);
  const rednessScore = clamp(98 - broadStd * 4.2 - chromaStd * 3.2 - hotFrac * 70, 18, 98);

  // ── 2. Breakout-like local red spots ──────────────────────────────────────
  const spotMask = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    if (mask[i] && redSmooth[i] - redLocal[i] > 2.1) spotMask[i] = 1;
  }
  const blobs = countBlobs(spotMask, w, h, { minArea: 3, maxArea: 900, minStrength: 0.2, strength: (i) => redSmooth[i] - redLocal[i] });
  let blobArea = 0;
  for (let i = 0; i < n; i++) if (spotMask[i]) blobArea++;
  const blobAreaFrac = blobArea / Math.max(1, count);
  const breakoutsScore = clamp(100 - Math.min(52, blobs.count * 6.5) - Math.min(28, blobAreaFrac * 1000), 15, 98);

  // ── 3. Tone evenness / dark spots (relative luminance contrast) ───────────
  const yBlur = boxBlur(Y, w, h, 14);
  let darkSum = 0;
  let darkFracCount = 0;
  for (let i = 0; i < n; i++) {
    if (!mask[i]) continue;
    const d = Math.max(0, yBlur[i] - Y[i]) / baseY;
    darkSum += d;
    if (d > 0.09) darkFracCount++;
  }
  const meanDark = darkSum / Math.max(1, count);
  const darkFrac = darkFracCount / Math.max(1, count);
  const pigmentationScore = clamp(98 - meanDark * 240 - darkFrac * 240 - chromaStd * 2.4 - broadStd * 2.0, 20, 98);

  // ── 4. Texture (relative high-frequency luminance detail) ─────────────────
  // Trim the strongest 8% of Laplacian responses so a few specular highlight
  // edges don't dominate texture (and don't systematically penalise one tone).
  const lapVals: number[] = [];
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (!mask[i]) continue;
      const lap = Y[i - w] + Y[i + w] + Y[i - 1] + Y[i + 1] - 4 * Y[i];
      lapVals.push(Math.abs(lap));
    }
  }
  lapVals.sort((a, b) => a - b);
  const lapKeep = Math.max(1, Math.floor(lapVals.length * 0.92));
  let lapSq = 0;
  for (let i = 0; i < lapKeep; i++) lapSq += lapVals[i] * lapVals[i];
  const lapRms = Math.sqrt(lapSq / lapKeep);
  const texRel = (lapRms / baseY) * 100;
  const textureScore = clamp(100 - Math.max(0, texRel - 2) * 4.6, 15, 98);

  // ── 5. Pores / tiny dark dots (relative to local skin brightness) ─────────
  const ySmall = boxBlur(Y, w, h, 2);
  let darkDots = 0;
  for (let i = 0; i < n; i++) {
    if (!mask[i]) continue;
    const dip = ySmall[i] - Y[i];
    if (dip / baseY > 0.045 && Y[i] < ySmall[i] * 0.96) darkDots++;
  }
  const darkDotDensity = darkDots / Math.max(1, count);
  const poresScore = clamp(100 - darkDotDensity * 520, 15, 98);

  // ── 6. Glow / radiance (local highlights relative to surrounding skin) ────
  // No absolute brightness target: we look for light catching the skin
  // (bright micro-highlights above the local tone) and penalise rough texture.
  const yBroad = boxBlur(Y, w, h, 10);
  let hiCount = 0;
  let hiStrengthSum = 0;
  for (let i = 0; i < n; i++) {
    if (!mask[i]) continue;
    const relLocal = Y[i] / Math.max(1, yBroad[i]);
    if (relLocal > 1.06 && Y[i] > baseY * 1.08) {
      hiCount++;
      hiStrengthSum += Math.min(1, relLocal - 1);
    }
  }
  const hiFrac = hiCount / Math.max(1, count);
  const hiStrength = hiStrengthSum / Math.max(1, hiCount);
  let glowScore = 62 + Math.min(26, hiFrac * 420 + hiStrength * 40 * Math.min(1, hiFrac * 14));
  if (texRel > 8) glowScore -= (texRel - 8) * 1.4;
  glowScore = clamp(glowScore, 22, 98);

  const raw: Scores = {
    glow: round(glowScore),
    redness: round(rednessScore),
    pigmentation: round(pigmentationScore),
    texture: round(textureScore),
    pores: round(poresScore),
    breakouts: round(breakoutsScore),
  };
  const scores = { ...raw };

  let overall = 0;
  for (const k of CONCERN_KEYS) overall += scores[k] * WEIGHTS[k];
  overall = round(overall);

  const notes = buildNotes({ lighting, coverage, scores, meanY, blobs: blobs.count, confidence });

  return {
    scores,
    overall,
    analysis: {
      lighting,
      confidence,
      skinCoverage: Math.round(coverage * 100) / 100,
      notes,
      raw: {
        meanLuma: Math.round(meanY * 10) / 10,
        redness: Math.round(redMedian * 100) / 100,
        spotDensity: Math.round(blobAreaFrac * 10000) / 10000,
        texture: Math.round(texRel * 100) / 100,
        darkDotDensity: Math.round(darkDotDensity * 10000) / 10000,
        rednessBlobs: blobs.count,
      },
    },
  };
}

function round(v: number): number {
  return Math.round(v);
}

interface BlobOptions {
  minArea: number;
  maxArea: number;
  minStrength: number;
  strength: (index: number) => number;
}

function countBlobs(mask: Uint8Array, w: number, h: number, opts: BlobOptions): { count: number } {
  const visited = new Uint8Array(mask.length);
  const stack: number[] = [];
  let count = 0;
  for (let i = 0; i < mask.length; i++) {
    if (!mask[i] || visited[i]) continue;
    stack.length = 0;
    stack.push(i);
    visited[i] = 1;
    let area = 0;
    let strengthSum = 0;
    let touchesEdge = false;
    while (stack.length) {
      const idx = stack.pop()!;
      const x = idx % w;
      const y = (idx - x) / w;
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) touchesEdge = true;
      area++;
      strengthSum += opts.strength(idx);
      // 4-neighbours
      if (x > 0 && mask[idx - 1] && !visited[idx - 1]) {
        visited[idx - 1] = 1;
        stack.push(idx - 1);
      }
      if (x < w - 1 && mask[idx + 1] && !visited[idx + 1]) {
        visited[idx + 1] = 1;
        stack.push(idx + 1);
      }
      if (y > 0 && mask[idx - w] && !visited[idx - w]) {
        visited[idx - w] = 1;
        stack.push(idx - w);
      }
      if (y < h - 1 && mask[idx + w] && !visited[idx + w]) {
        visited[idx + w] = 1;
        stack.push(idx + w);
      }
    }
    if (area < opts.minArea || area > opts.maxArea || touchesEdge) continue;
    if (strengthSum / area < opts.minStrength) continue;
    count++;
  }
  return { count };
}

interface NoteInput {
  lighting: Lighting;
  coverage: number;
  scores: Scores;
  meanY: number;
  blobs: number;
  confidence: number;
}

export function buildNotes({ lighting, coverage, scores, blobs }: NoteInput): string[] {
  const notes: string[] = [];
  if (lighting === "dim") notes.push("This photo is on the dark side, so fine detail is harder to read. A little more even light will compare better next time.");
  if (lighting === "bright") notes.push("This photo is quite bright — some detail may be washed out by the light.");
  if (lighting === "uneven") notes.push("Uneven lighting can exaggerate shadow and flush. Try facing a window next time.");
  if (coverage < 0.25) notes.push("We couldn't see much skin in the centre of the photo. Centre your face in the frame for a better read.");

  if (scores.breakouts < 62 || (blobs >= 3 && scores.breakouts < 72)) {
    notes.push("A few red spots showed up relative to the skin around them — could be breakouts, could just be a flush.");
  }
  if (scores.redness < 55) notes.push("Some areas read a little more flushed than the rest of your skin in this photo.");
  if (scores.pigmentation < 60) notes.push("A few darker patches are showing up relative to the rest of the photo.");
  if (scores.texture < 58) notes.push("Fine texture is showing — some of that is just camera sharpness or noise.");
  if (scores.pores < 58) notes.push("Pore-like detail is fairly visible relative to the skin around it in this photo.");
  if (scores.glow >= 86 && lighting === "good") notes.push("The light is catching your skin nicely here — a visual guess, not a complexion verdict.");
  if (notes.length === 0) notes.push("Nothing dramatic jumped out. In this light, your skin looks fairly settled — a visual estimate, not a diagnosis.");
  return notes.slice(0, 4);
}

/** Draw the photo's centre region into a small square canvas and analyse it. */
export async function analyzeImageBlob(blob: Blob): Promise<PixelAnalysisResult> {
  const bitmap = await loadBitmap(blob);
  const size = ANALYSIS_SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  // Centre crop: 76% of the shorter side, nudged slightly up (faces sit high).
  const side = Math.min(bitmap.width, bitmap.height) * 0.76;
  const sx = (bitmap.width - side) / 2;
  const sy = Math.max(0, (bitmap.height - side) / 2 - bitmap.height * 0.03);
  ctx.drawImage(bitmap as CanvasImageSource, sx, sy, side, side, 0, 0, size, size);
  if ("close" in bitmap && typeof (bitmap as ImageBitmap).close === "function") (bitmap as ImageBitmap).close();
  const imageData = ctx.getImageData(0, 0, size, size);
  return analyzePixels(imageData.data as unknown as Uint8ClampedArray, size, size);
}

async function loadBitmap(blob: Blob): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === "function") {
    try {
      return await createImageBitmap(blob);
    } catch {
      /* fall through to <img> */
    }
  }
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.decoding = "async";
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("We couldn't read that image. Try a JPEG or PNG."));
      img.src = url;
    });
    return img;
  } finally {
    // Revoked by caller? The image is drawn synchronously right after loading, so
    // keep the URL alive briefly.
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }
}
