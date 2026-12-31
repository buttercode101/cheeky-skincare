import { CONCERNS } from "./types";
import type { FeelingLog, PhotoEntry, Product, Profile, RoutineLog, RoutineStep, SyncEnvelope } from "./types";
import { adherenceWindow, stepsForDate, STEP_META } from "./routine";
import { formatMedium, fromKey, todayKey } from "./format";
import { analyzeProduct, CATEGORY_LABELS } from "./ingredients";

export interface ReportInput {
  profile: Profile;
  photos: PhotoEntry[];
  products: Product[];
  steps: RoutineStep[];
  logs: Record<string, RoutineLog>;
  feelings: FeelingLog[];
  exportedAt: number;
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  setTimeout(() => {
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }, 0);
}

export function downloadText(text: string, filename: string, mime = "text/plain;charset=utf-8"): void {
  downloadBlob(new Blob([text], { type: mime }), filename);
}

function csvCell(v: unknown): string {
  const s = v === undefined || v === null ? "" : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function buildCsv(input: ReportInput): string {
  const photosByDate = new Map<string, PhotoEntry>();
  for (const p of input.photos) {
    const cur = photosByDate.get(p.dateKey);
    if (!cur || p.createdAt > cur.createdAt) photosByDate.set(p.dateKey, p);
  }
  const feelingsByDate = new Map(input.feelings.map((f) => [f.dateKey, f]));
  const logsByDate = input.logs;
  const dates = new Set<string>([todayKey(), ...photosByDate.keys(), ...Object.keys(logsByDate), ...input.feelings.map((f) => f.dateKey)]);
  const sorted = [...dates].sort();

  const header = [
    "date",
    "photo_overall",
    "glow",
    "calm",
    "even_tone",
    "smoothness",
    "pores",
    "clear_spots",
    "am_done",
    "am_scheduled",
    "pm_done",
    "pm_scheduled",
    "mood",
    "feeling_note",
    "photo_note",
  ];
  const rows = [header.join(",")];
  for (const d of sorted) {
    const p = photosByDate.get(d);
    const sched = stepsForDate(input.steps, d);
    const log = logsByDate[d];
    const am = sched.filter((s) => s.period === "AM");
    const pm = sched.filter((s) => s.period === "PM");
    const amDone = am.filter((s) => log && typeof log.am[s.id] === "number").length;
    const pmDone = pm.filter((s) => log && typeof log.pm[s.id] === "number").length;
    const f = feelingsByDate.get(d);
    rows.push(
      [
        d,
        p?.overall ?? "",
        p?.scores.glow ?? "",
        p?.scores.redness ?? "",
        p?.scores.pigmentation ?? "",
        p?.scores.texture ?? "",
        p?.scores.pores ?? "",
        p?.scores.breakouts ?? "",
        amDone,
        am.length,
        pmDone,
        pm.length,
        f?.mood ?? "",
        f?.note ?? "",
        p?.note ?? "",
      ]
        .map(csvCell)
        .join(","),
    );
  }
  // A blank line then the shelf as a second small table keeps the file
  // spreadsheet-friendly while still being easy to read.
  rows.push("");
  rows.push(["saved_product", "brand", "category", "source", "ingredient_score", "barcode"].join(","));
  for (const prod of input.products) {
    const a = analyzeProduct(prod.ingredientsText, { skinType: input.profile.skinType, concerns: input.profile.concerns });
    rows.push([prod.name, prod.brand, CATEGORY_LABELS[prod.category] || prod.category, prod.source, a.score, prod.barcode || ""].map(csvCell).join(","));
  }
  return "\uFEFF" + rows.join("\r\n") + "\r\n";
}

export function buildBackup(input: ReportInput, blobs: Record<string, string>): SyncEnvelope {
  return {
    version: 1,
    exportedAt: input.exportedAt,
    profile: input.profile,
    photos: input.photos,
    blobs,
    products: input.products,
    steps: input.steps,
    routineLogs: Object.values(input.logs),
    feelings: input.feelings,
    tombstones: [],
  };
}

export interface TrendSummary {
  overallDelta: number | null;
  perConcern: { key: string; label: string; delta: number }[];
}

export function trendSummary(photos: PhotoEntry[]): TrendSummary {
  const asc = [...photos].sort((a, b) => a.createdAt - b.createdAt);
  if (asc.length < 2) return { overallDelta: null, perConcern: [] };
  // Compare the latest photo with the earliest one at least 3 days before it when
  // possible, otherwise simply the earliest logged photo.
  const latest = asc[asc.length - 1];
  const baseline = asc.find((p) => latest.createdAt - p.createdAt >= 3 * 86400000) || asc[0];
  return {
    overallDelta: latest.overall - baseline.overall,
    perConcern: CONCERNS.map((c) => ({
      key: c.key,
      label: c.label,
      delta: latest.scores[c.key] - baseline.scores[c.key],
    })),
  };
}

export function validateEnvelope(raw: unknown): SyncEnvelope {
  const obj = raw as Partial<SyncEnvelope> | null;
  if (!obj || typeof obj !== "object") throw new Error("That file doesn't look like a Cheeky backup.");
  if (obj.version !== 1) throw new Error("That backup was made by a different version of Cheeky.");
  const arr = <T>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);
  const photos = arr<PhotoEntry>(obj.photos).filter((p) => p && typeof p.id === "string" && p.scores);
  const products = arr<Product>(obj.products).filter((p) => p && typeof p.id === "string");
  const steps = arr<RoutineStep>(obj.steps).filter((s) => s && typeof s.id === "string");
  return {
    version: 1,
    exportedAt: typeof obj.exportedAt === "number" ? obj.exportedAt : Date.now(),
    profile: obj.profile && typeof obj.profile === "object" ? obj.profile : { name: "", skinType: "", concerns: [], createdAt: 0, updatedAt: 0 },
    photos,
    blobs: obj.blobs && typeof obj.blobs === "object" ? (obj.blobs as Record<string, string>) : {},
    products,
    steps,
    routineLogs: arr<RoutineLog>(obj.routineLogs).filter((l) => l && typeof l.dateKey === "string"),
    feelings: arr<FeelingLog>(obj.feelings).filter((f) => f && typeof f.dateKey === "string"),
    tombstones: arr<{ id: string; at: number }>(obj.tombstones),
  };
}

// PDF helpers -------------------------------------------------------------

const INK: [number, number, number] = [20, 22, 30];
const MUTED: [number, number, number] = [108, 112, 128];
const ACCENT: [number, number, number] = [232, 98, 122];
const TEAL: [number, number, number] = [33, 150, 138];

export async function buildPdf(input: ReportInput): Promise<Blob> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const W = 210;
  const H = 297;
  const M = 16;
  const contentW = W - M * 2;
  let y = 0;

  const setFill = (rgb: [number, number, number]) => doc.setFillColor(rgb[0], rgb[1], rgb[2]);
  const setText = (rgb: [number, number, number]) => doc.setTextColor(rgb[0], rgb[1], rgb[2]);

  const footer = () => {
    const page = doc.getNumberOfPages();
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    setText(MUTED);
    doc.text("Cheeky - free forever, no account, no nonsense. Visual estimates, not medical advice.", M, H - 9);
    doc.text(`${page}`, W - M, H - 9, { align: "right" });
  };

  const newPage = () => {
    footer();
    doc.addPage();
    y = M;
  };
  const ensure = (needed: number) => {
    if (y + needed > H - 20) newPage();
  };

  const sectionTitle = (title: string, sub?: string) => {
    ensure(18);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    setText(INK);
    doc.text(title, M, y);
    y += 5.5;
    if (sub) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      setText(MUTED);
      doc.text(sub, M, y, { maxWidth: contentW });
      y += 5;
    }
    y += 2;
  };

  // Cover strip -------------------------------------------------------------
  setFill([250, 237, 240]);
  doc.rect(0, 0, W, 46, "F");
  setFill(ACCENT);
  doc.circle(M + 7, 17, 6, "F");
  setFill([255, 255, 255]);
  doc.circle(M + 7, 17, 2.6, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(24);
  setText(INK);
  doc.text("Cheeky", M + 17, 19);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  setText(MUTED);
  doc.text("Skincare progress report", M + 17, 25.5);
  doc.setFontSize(9);
  const who = input.profile.name?.trim() ? `${input.profile.name.trim()} - ` : "";
  doc.text(`${who}generated ${formatMedium(todayKey())}`, M, 37);
  y = 56;

  // Summary cards -----------------------------------------------------------
  const asc = [...input.photos].sort((a, b) => a.createdAt - b.createdAt);
  const latest = asc[asc.length - 1];
  const first = asc[0];
  const trends = trendSummary(input.photos);
  const window = adherenceWindow(30, input.logs, input.steps, input.photos);
  const adherenceDays = window.filter((d) => !d.rest);
  const doneSteps = adherenceDays.reduce((s, d) => s + d.done, 0);
  const schedSteps = adherenceDays.reduce((s, d) => s + d.scheduled, 0);
  const adherenceRate = schedSteps ? Math.round((doneSteps / schedSteps) * 100) : 0;
  const loggedDays = adherenceDays.filter((d) => d.done > 0).length;

  const cards: [string, string, string][] = [
    ["Skin check-ins", String(input.photos.length), first ? `since ${formatMedium(first.dateKey)}` : "no check-ins yet"],
    ["Latest overall", latest ? `${latest.overall}/100` : "-", latest ? formatMedium(latest.dateKey) : "take your first photo"],
    [
      "Overall change",
      trends.overallDelta === null ? "-" : `${trends.overallDelta >= 0 ? "+" : ""}${trends.overallDelta}`,
      trends.overallDelta === null ? "needs two check-ins" : "latest vs earliest",
    ],
    ["Routine consistency", schedSteps ? `${adherenceRate}%` : "-", `last 30 days - ${loggedDays} active day${loggedDays === 1 ? "" : "s"}`],
  ];
  const cw = (contentW - 9) / 4;
  cards.forEach(([label, value, sub], i) => {
    const x = M + i * (cw + 3);
    setFill([247, 247, 250]);
    doc.roundedRect(x, y, cw, 24, 2.5, 2.5, "F");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    setText(MUTED);
    doc.text(label.toUpperCase(), x + 3.5, y + 6.5);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(15);
    setText(INK);
    doc.text(value, x + 3.5, y + 15);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    setText(MUTED);
    doc.text(sub, x + 3.5, y + 20.2, { maxWidth: cw - 6 });
  });
  y += 34;

  // Profile line -------------------------------------------------------------
  const skinType = input.profile.skinType ? input.profile.skinType[0].toUpperCase() + input.profile.skinType.slice(1) : "not set";
  const concerns = input.profile.concerns.length ? input.profile.concerns.join(", ") : "none selected";
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  setText(MUTED);
  doc.text(`Skin type: ${skinType}   |   Focus areas: ${concerns}`, M, y);
  y += 9;

  // Check-ins ---------------------------------------------------------------
  sectionTitle("Skin check-ins", "Scores run 0-100 and are visual estimates from your photos, not a diagnosis.");
  if (input.photos.length === 0) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    setText(MUTED);
    doc.text("No photos logged yet.", M, y);
    y += 10;
  } else {
    for (const p of [...input.photos].sort((a, b) => b.createdAt - a.createdAt)) {
      ensure(43);
      setFill([250, 250, 252]);
      doc.roundedRect(M, y, contentW, 38, 2.5, 2.5, "F");
      // Thumbnail
      try {
        if (p.thumb) {
          const fmt = p.thumb.includes("image/png") ? "PNG" : "JPEG";
          doc.addImage(p.thumb, fmt, M + 3, y + 3, 32, 32, undefined, "FAST");
        }
      } catch {
        /* skip broken thumb */
      }
      const tx = M + 40;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10.5);
      setText(INK);
      doc.text(`${formatMedium(p.dateKey)}  -  Overall ${p.overall}/100`, tx, y + 8);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      setText(MUTED);
      const scoreLine = CONCERNS.map((c) => `${c.label} ${p.scores[c.key]}`).join("   ");
      doc.text(scoreLine, tx, y + 14.5);
      const note = p.note ? `Note: ${p.note}` : p.analysis.notes[0] || "";
      doc.text(doc.splitTextToSize(note, contentW - 45).slice(0, 2), tx, y + 20.5);
      const conf = `Lighting: ${p.analysis.lighting}  -  Confidence ${Math.round(p.analysis.confidence * 100)}%`;
      doc.setTextColor(TEAL[0], TEAL[1], TEAL[2]);
      doc.text(conf, tx, y + 33.5);
      y += 42;
    }
  }
  y += 2;

  // Trends ------------------------------------------------------------------
  if (trends.perConcern.length > 0) {
    sectionTitle("What changed", "Positive means an improvement between your earliest and latest check-ins.");
    const colW = contentW / 3;
    trends.perConcern.forEach((t, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      if (col === 0) ensure(18);
      const x = M + col * colW;
      const yy = y + row * 14;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      setText(MUTED);
      doc.text(t.label, x, yy + 4);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      if (t.delta > 0) setText(TEAL);
      else if (t.delta < 0) setText(ACCENT);
      else setText(INK);
      doc.text(`${t.delta > 0 ? "+" : ""}${t.delta}`, x, yy + 10);
    });
    y += Math.ceil(trends.perConcern.length / 3) * 14 + 6;
  }

  // Routine -----------------------------------------------------------------
  sectionTitle("Routine & consistency", "Consistency is counted from your logged steps for the routine saved today.");
  const am = input.steps.filter((s) => s.period === "AM");
  const pm = input.steps.filter((s) => s.period === "PM");
  if (input.steps.length === 0) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    setText(MUTED);
    doc.text("No routine steps yet.", M, y);
    y += 10;
  } else {
    ensure(Math.max(am.length, pm.length) * 5 + 16);
    const colW = (contentW - 6) / 2;
    for (const [label, list, col] of [
      ["Morning (AM)", am, 0],
      ["Evening (PM)", pm, 1],
    ] as [string, RoutineStep[], number][]) {
      const x = M + col * (colW + 6);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9.5);
      setText(INK);
      doc.text(label, x, y + 4);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      setText(MUTED);
      let yy = y + 10;
      if (list.length === 0) {
        doc.text("Nothing scheduled.", x, yy);
        yy += 5;
      }
      for (const s of list.sort((a, b) => STEP_META[a.category].order - STEP_META[b.category].order)) {
        doc.text(`- ${s.name} (${STEP_META[s.category].label})`, x, yy, { maxWidth: colW });
        yy += 5.5;
      }
    }
    y += Math.max(am.length, pm.length) * 5.5 + 20;
  }

  // Shelf -------------------------------------------------------------------
  sectionTitle("Your shelf", "Ingredient scores are personalised to your profile and based only on the ingredient list you saved.");
  if (input.products.length === 0) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    setText(MUTED);
    doc.text("No products saved yet.", M, y);
    y += 10;
  } else {
    for (const prod of input.products) {
      ensure(13);
      const a = analyzeProduct(prod.ingredientsText, { skinType: input.profile.skinType, concerns: input.profile.concerns });
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9.5);
      setText(INK);
      doc.text(`${prod.brand ? prod.brand + " - " : ""}${prod.name}`, M, y, { maxWidth: contentW - 36 });
      doc.setFont("helvetica", "bold");
      setText(a.score >= 70 ? TEAL : ACCENT);
      doc.text(`${a.score}/100`, W - M, y, { align: "right" });
      y += 4.6;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      setText(MUTED);
      const bits = [CATEGORY_LABELS[prod.category], a.verdict.label];
      if (a.flags.length) bits.push(a.flags.map((fl) => fl.label).join(", "));
      doc.text(bits.join("  -  "), M, y, { maxWidth: contentW });
      y += 7;
    }
  }

  // Feelings ---------------------------------------------------------------
  if (input.feelings.length > 0) {
    sectionTitle("How your skin felt");
    const recent = [...input.feelings].sort((a, b) => b.dateKey.localeCompare(a.dateKey)).slice(0, 14);
    for (const f of recent) {
      ensure(8);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      setText(INK);
      const stars = ["", "SOS", "Grumpy", "Meh", "Chill", "Glowing"][f.mood];
      doc.text(`${formatMedium(f.dateKey)}  -  ${f.mood}/5 ${stars}${f.note ? "  -  " + f.note : ""}`, M, y, {
        maxWidth: contentW,
      });
      y += 6;
    }
    y += 4;
  }

  // Disclaimer ---------------------------------------------------------------
  ensure(28);
  setFill([247, 247, 250]);
  doc.roundedRect(M, y, contentW, 24, 2.5, 2.5, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  setText(INK);
  doc.text("A note on limits", M + 4, y + 7);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  setText(MUTED);
  doc.text(
    doc.splitTextToSize(
      "Photo scores are camera-based visual estimates and can change with lighting, angle and camera settings. Ingredient flags are general information, not medical advice. Patch test new products and see a doctor for persistent or severe skin concerns.",
      contentW - 8,
    ),
    M + 4,
    y + 12,
  );
  footer();
  return doc.output("blob");
}

export function dateKeyFromDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function photoDateLabel(p: PhotoEntry): string {
  return `${fromKey(p.dateKey).getDate()} ${formatMedium(p.dateKey).split(" ").slice(1).join(" ")}`;
}
