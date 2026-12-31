import type { ConcernKey, Lighting, PhotoAnalysis, Scores } from "./types";
import { CONCERN_KEYS } from "./types";

/**
 * On-device "visual estimate" analysis.
 *
 * Everything here runs in the browser on a small centre-cropped copy of the photo.
 * It is intentionally a set of colour/texture signals, NOT a diagnostic model:
 *  - higher score = calmer / clearer / more even (so improvements go up)
 *  - values are relative estimates and depend on lighting, angle, camera processing
 *
 * The pure pixel function is exported for unit tests.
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

export interface PixelAnalysisResult {
  scores: Scores;
  overall: number;
  analysis: PhotoAnalysis;
}

export function analyzePixels(data: Uint8ClampedArray | number[], w: number, h: number): PixelAnalysisResult {
  const n = w * h;
  const Y = new Float32Array(n);
  const red = new Float32Array(n); // (R - G) / (R + G + B) * 100, around 5–20 for skin
  const skin = new Uint8Array(n);
  let skinCount = 0;
  let sumY = 0;
  let sumY2 = 0;
  let sumRed = 0;
  let specCount = 0;

  for (let i = 0; i < n; i++) {
    const R = data[i * 4];
    const G = data[i * 4 + 1];
    const B = data[i * 4 + 2];
    const y = 0.299 * R + 0.587 * G + 0.114 * B;
    Y[i] = y;
    const r = ((R - G) / (R + G + B + 1)) * 100;
    red[i] = r;
    const isSkin = y > 36 && R > B * 1.02 && R >= G * 0.96 && r > 1.0;
    if (isSkin) {
      skin[i] = 1;
      skinCount++;
      sumY += y;
      sumY2 += y * y;
      sumRed += r;
      if (y > 212) specCount++;
    }
  }

  // Fall back to the whole crop if the skin mask found almost nothing (so the
  // UI can still show a degraded read, flagged as low confidence).
  const useAll = skinCount < n * 0.08;
  const mask = useAll ? new Uint8Array(n).fill(1) : skin;
  const count = useAll ? n : skinCount;
  // When the skin mask found almost nothing, fall back to stats over the whole
  // crop instead of dividing the (empty) skin sums by a bare 1.
  let meanY: number;
  let variance: number;
  let meanRed: number;
  if (useAll) {
    let allY = 0;
    let allY2 = 0;
    let allRed = 0;
    for (let i = 0; i < n; i++) {
      allY += Y[i];
      allY2 += Y[i] * Y[i];
      allRed += red[i];
    }
    meanY = allY / n;
    variance = Math.max(0, allY2 / n - meanY * meanY);
    meanRed = allRed / n;
  } else {
    meanY = sumY / skinCount;
    variance = Math.max(0, sumY2 / skinCount - meanY * meanY);
    meanRed = sumRed / skinCount;
  }
  const stdY = Math.sqrt(variance);
  const coverage = skinCount / n;

  // ── Lighting quality ──────────────────────────────────────────────────────
  let lighting: Lighting = "good";
  if (meanY < 72) lighting = "dim";
  else if (meanY > 205) lighting = "bright";
  else if (stdY > 54) lighting = "uneven";
  let confidence = lighting === "good" ? 0.86 : lighting === "uneven" ? 0.62 : 0.58;
  if (coverage < 0.25) confidence *= 0.78;
  confidence = Math.round(confidence * 100) / 100;

  // ── 1. Redness / calm ─────────────────────────────────────────────────────
  const redSmooth = boxBlur(red, w, h, 1);
  const redBase = useAll ? meanRed : sumRed / skinCount;
  // 8–17 is a typical facial redness range under neutral light.
  const rednessScore = clamp(100 - (redBase - 7.5) * 5.6, 18, 98);

  // ── 2. Breakout-like red spots ────────────────────────────────────────────
  const redLocal = boxBlur(redSmooth, w, h, 6);
  const spotMask = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    if (mask[i] && redSmooth[i] - redLocal[i] > 2.1) spotMask[i] = 1;
  }
  const blobs = countBlobs(spotMask, w, h, { minArea: 3, maxArea: 900, minStrength: 0.2, strength: (i) => redSmooth[i] - redLocal[i] });
  let blobArea = 0;
  for (let i = 0; i < n; i++) if (spotMask[i]) blobArea++;
  const blobAreaFrac = blobArea / Math.max(1, count);
  const breakoutsScore = clamp(100 - Math.min(52, blobs.count * 6.5) - Math.min(28, blobAreaFrac * 1000), 15, 98);

  // ── 3. Tone evenness / dark spots ─────────────────────────────────────────
  const yBlur = boxBlur(Y, w, h, 14);
  let darkSum = 0;
  let darkFracCount = 0;
  for (let i = 0; i < n; i++) {
    if (!mask[i]) continue;
    const d = Math.max(0, yBlur[i] - Y[i]);
    darkSum += d;
    if (d > 13) darkFracCount++;
  }
  const meanDark = darkSum / Math.max(1, count);
  const darkFrac = darkFracCount / Math.max(1, count);
  // Chroma blotchiness: how much redness varies at a broad scale
  const redBroad = boxBlur(redSmooth, w, h, 10);
  let chromaVar = 0;
  for (let i = 0; i < n; i++) {
    if (!mask[i]) continue;
    const d = redSmooth[i] - redBroad[i];
    chromaVar += d * d;
  }
  const chromaStd = Math.sqrt(chromaVar / Math.max(1, count));
  const pigmentationScore = clamp(100 - meanDark * 2.6 - darkFrac * 220 - chromaStd * 3.4, 20, 98);

  // ── 4. Texture (high-frequency luminance detail) ──────────────────────────
  let lapSq = 0;
  let lapCount = 0;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (!mask[i]) continue;
      const lap = Y[i - w] + Y[i + w] + Y[i - 1] + Y[i + 1] - 4 * Y[i];
      lapSq += lap * lap;
      lapCount++;
    }
  }
  const tex = Math.sqrt(lapSq / Math.max(1, lapCount));
  const textureScore = clamp(100 - (tex - 1.9) * 4.4, 15, 98);

  // ── 5. Pores / tiny dark dots ─────────────────────────────────────────────
  const ySmall = boxBlur(Y, w, h, 2);
  let darkDots = 0;
  for (let i = 0; i < n; i++) {
    if (!mask[i]) continue;
    if (ySmall[i] - Y[i] > 4.6 && Y[i] < ySmall[i] * 0.955) darkDots++;
  }
  const darkDotDensity = darkDots / Math.max(1, count);
  const poresScore = clamp(100 - darkDotDensity * 560, 15, 98);

  // ── 6. Glow / radiance ────────────────────────────────────────────────────
  const specFrac = specCount / Math.max(1, skinCount);
  let glowScore = 94 - Math.abs(meanY - 152) * 0.3;
  if (specFrac > 0.1) glowScore -= (specFrac - 0.1) * 90;
  if (specFrac < 0.004) glowScore -= 6; // no highlights at all = flat-looking
  if (tex > 7) glowScore -= (tex - 7) * 1.2;
  glowScore = clamp(glowScore, 22, 98);

  const raw: Scores = {
    glow: round(glowScore),
    redness: round(rednessScore),
    pigmentation: round(pigmentationScore),
    texture: round(textureScore),
    pores: round(poresScore),
    breakouts: round(breakoutsScore),
  };

  // Apply a mild low-light confidence shrink toward 65 so bad photos don't
  // produce wild swings in the trend, while still showing the raw direction.
  const scores = { ...raw };
  if (lighting !== "good" || coverage < 0.25) {
    for (const k of CONCERN_KEYS) {
      scores[k] = round(raw[k] * 0.72 + 65 * 0.28);
    }
  }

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
        redness: Math.round(redBase * 100) / 100,
        spotDensity: Math.round(blobAreaFrac * 10000) / 10000,
        texture: Math.round(tex * 100) / 100,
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
  if (lighting === "dim") notes.push("This photo is on the dim side. A brighter one will compare better next time.");
  if (lighting === "bright") notes.push("A little bright — some detail may be washed out by the light.");
  if (lighting === "uneven") notes.push("Uneven lighting can exaggerate redness and shadow. Try facing a window next time.");
  if (coverage < 0.25) notes.push("We couldn't see much skin in the centre of the photo. Centre your face in the frame for a better read.");

  if (scores.breakouts < 62 || (blobs >= 3 && scores.breakouts < 72)) {
    notes.push("A few red spots showed up in the centre — could be breakouts, could just be a flush.");
  }
  if (scores.redness < 55) notes.push("Your skin reads a little flushed in this light.");
  if (scores.pigmentation < 60) notes.push("A few darker patches are showing up compared with the rest of the photo.");
  if (scores.texture < 58) notes.push("Fine texture is showing — some of that is just camera sharpness.");
  if (scores.pores < 58) notes.push("Pore-like detail is fairly visible in the centre of the photo.");
  if (scores.glow >= 86 && lighting === "good") notes.push("Lovely radiance — the light is catching you well.");
  if (notes.length === 0) notes.push("Nothing dramatic jumped out. Your skin looks pretty settled in this light.");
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
