import { analyzeProduct, type ActiveFamilies } from "./ingredients";
import { fromKey, shiftKey, todayKey } from "./format";
import type {
  DayAdherence,
  Period,
  PhotoEntry,
  Product,
  Profile,
  RoutineLog,
  RoutineStep,
  StepCategory,
} from "./types";

export const STEP_META: Record<StepCategory, { label: string; order: number; blurb: string }> = {
  cleanse: { label: "Cleanse", order: 1, blurb: "Start with a clean slate." },
  tone: { label: "Tone / essence", order: 2, blurb: "A light hydrating layer." },
  treat: { label: "Treat", order: 3, blurb: "Serums and actives go here." },
  eye: { label: "Eye care", order: 4, blurb: "A little TLC for the eye area." },
  moisturize: { label: "Moisturise", order: 5, blurb: "Seal in the good stuff." },
  spf: { label: "Protect (SPF)", order: 6, blurb: "Non-negotiable in the morning." },
  oil: { label: "Face oil", order: 7, blurb: "Optional last layer at night." },
  mask: { label: "Mask", order: 8, blurb: "A weekly-ish treat." },
};

export const STEP_ORDER: StepCategory[] = ["cleanse", "tone", "treat", "eye", "moisturize", "spf", "oil", "mask"];

export const STEP_ICON: Record<StepCategory, string> = {
  cleanse: "droplets",
  tone: "waves",
  treat: "sparkles",
  eye: "eye",
  moisturize: "cloud",
  spf: "sun",
  oil: "leaf",
  mask: "flower",
};

export const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6];

export const SCHEDULE_PRESETS: { id: string; label: string; days: number[] }[] = [
  { id: "daily", label: "Every day", days: EVERY_DAY },
  { id: "weekdays", label: "Weekdays", days: [1, 2, 3, 4, 5] },
  { id: "mwf", label: "Mon · Wed · Fri", days: [1, 3, 5] },
  { id: "tth", label: "Tue · Thu · Sat", days: [2, 4, 6] },
  { id: "twice", label: "Twice a week", days: [1, 4] },
  { id: "weekly", label: "Once a week", days: [0] },
];

export function dayOfWeek(dateKey: string): number {
  return fromKey(dateKey).getDay();
}

export function orderedSteps(steps: RoutineStep[], period: Period): RoutineStep[] {
  return steps
    .filter((s) => s.period === period)
    .sort((a, b) => {
      const oa = STEP_META[a.category].order;
      const ob = STEP_META[b.category].order;
      if (oa !== ob) return oa - ob;
      return a.createdAt - b.createdAt;
    });
}

export function stepsForDate(steps: RoutineStep[], dateKey: string, period?: Period): RoutineStep[] {
  const dow = dayOfWeek(dateKey);
  const periods: Period[] = period ? [period] : ["AM", "PM"];
  return periods.flatMap((p) => orderedSteps(steps, p).filter((s) => s.days.includes(dow)));
}

export function emptyLog(dateKey: string): RoutineLog {
  return { dateKey, am: {}, pm: {}, updatedAt: 0 };
}

export function logDoneCount(log: RoutineLog | undefined, period: Period, stepIds: string[]): number {
  if (!log) return 0;
  const map = period === "AM" ? log.am : log.pm;
  return stepIds.filter((id) => typeof map[id] === "number").length;
}

export function toggleStepLog(log: RoutineLog | undefined, period: Period, stepId: string, now = Date.now()): RoutineLog {
  const base: RoutineLog = log ? { ...log, am: { ...log.am }, pm: { ...log.pm } } : emptyLog(todayKey());
  const map = period === "AM" ? base.am : base.pm;
  if (typeof map[stepId] === "number") delete map[stepId];
  else map[stepId] = now;
  base.updatedAt = now;
  return base;
}

export function dayAdherence(
  dateKey: string,
  steps: RoutineStep[],
  log: RoutineLog | undefined,
  photosByDate?: Map<string, PhotoEntry>,
): DayAdherence {
  const scheduled = stepsForDate(steps, dateKey);
  const am = scheduled.filter((s) => s.period === "AM");
  const pm = scheduled.filter((s) => s.period === "PM");
  const amIds = am.map((s) => s.id);
  const pmIds = pm.map((s) => s.id);
  const done = logDoneCount(log, "AM", amIds) + logDoneCount(log, "PM", pmIds);
  const total = scheduled.length;
  const photo = photosByDate?.get(dateKey);
  return {
    dateKey,
    scheduled: total,
    done,
    ratio: total === 0 ? 0 : done / total,
    rest: total === 0,
    hasPhoto: !!photo,
    photoScore: photo?.overall,
  };
}

/**
 * A gentle streak: a day counts if at least one scheduled step was logged.
 * Days with nothing scheduled never break the streak, and today is always
 * treated as "still in progress" (it can only add to the streak, never end it).
 */
export function computeStreak(logs: Record<string, RoutineLog>, steps: RoutineStep[], today: string = todayKey()): number {
  if (steps.length === 0) return 0;
  let streak = 0;
  for (let i = 0; i < 400; i++) {
    const key = shiftKey(today, -i);
    const scheduled = stepsForDate(steps, key);
    if (scheduled.length === 0) continue; // rest day — neither adds nor breaks
    const log = logs[key];
    const amIds = scheduled.filter((s) => s.period === "AM").map((s) => s.id);
    const pmIds = scheduled.filter((s) => s.period === "PM").map((s) => s.id);
    const done = logDoneCount(log, "AM", amIds) + logDoneCount(log, "PM", pmIds);
    if (done > 0) {
      streak++;
      continue;
    }
    if (i === 0) continue; // today isn't over yet
    break;
  }
  return streak;
}

export interface AdherenceStats {
  done: number;
  scheduled: number;
  rate: number; // 0..1
  fullDays: number;
  activeDays: number;
}

export function adherenceStats(
  days: number,
  logs: Record<string, RoutineLog>,
  steps: RoutineStep[],
  today: string = todayKey(),
): AdherenceStats {
  let done = 0;
  let scheduled = 0;
  let fullDays = 0;
  let activeDays = 0;
  for (let i = 0; i < days; i++) {
    const key = shiftKey(today, -i);
    const sched = stepsForDate(steps, key);
    if (sched.length === 0) continue;
    activeDays++;
    const a = dayAdherence(key, steps, logs[key]);
    scheduled += a.scheduled;
    done += a.done;
    if (a.scheduled > 0 && a.done >= a.scheduled) fullDays++;
  }
  return { done, scheduled, rate: scheduled === 0 ? 0 : done / scheduled, fullDays, activeDays };
}

export function adherenceWindow(
  days: number,
  logs: Record<string, RoutineLog>,
  steps: RoutineStep[],
  photos: PhotoEntry[],
  today: string = todayKey(),
): DayAdherence[] {
  const byDate = new Map<string, PhotoEntry>();
  for (const p of photos) {
    const existing = byDate.get(p.dateKey);
    if (!existing || p.createdAt > existing.createdAt) byDate.set(p.dateKey, p);
  }
  const out: DayAdherence[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const key = shiftKey(today, -i);
    out.push(dayAdherence(key, steps, logs[key], byDate));
  }
  return out;
}

export interface RoutineNote {
  level: "warn" | "tip" | "good";
  title: string;
  detail: string;
  stepIds?: string[];
  /** Warnings are "precaution" — things to consider, not hard rules or guaranteed clashes. */
  kind?: "precaution" | "tip" | "good";
  /** Whether the note is about steps sharing the same shift. */
  sameShift?: boolean;
  /** Why this note applies right now: routine, frequency and skin context. */
  context?: string[];
}

export interface RoutineContext {
  /** The user has said their skin is feeling irritated or reactive right now. */
  irritated?: boolean;
}

interface PeriodFamilies {
  families: ActiveFamilies;
  acidSteps: RoutineStep[];
  retinoidSteps: RoutineStep[];
  bpoSteps: RoutineStep[];
  vitCSteps: RoutineStep[];
  copperSteps: RoutineStep[];
  exfoliantSteps: RoutineStep[];
}

function collectFamilies(periodSteps: RoutineStep[], productsById: Map<string, Product>, profile: Profile | null): PeriodFamilies {
  const families: ActiveFamilies = {
    retinoid: 0,
    aha: 0,
    bha: 0,
    bpo: 0,
    vitaminC: 0,
    copper: 0,
    exfoliants: 0,
    spf: 0,
    niacinamide: false,
    fragrance: false,
    dryingAlcohol: false,
    pregnancy: [],
  };
  const acidSteps: RoutineStep[] = [];
  const retinoidSteps: RoutineStep[] = [];
  const bpoSteps: RoutineStep[] = [];
  const vitCSteps: RoutineStep[] = [];
  const copperSteps: RoutineStep[] = [];
  const exfoliantSteps: RoutineStep[] = [];
  for (const s of periodSteps) {
    const p = s.productId ? productsById.get(s.productId) : undefined;
    if (!p) {
      // Custom steps without a linked product: infer from the name.
      const n = s.name.toLowerCase();
      const fake = analyzeProduct(inferInciFromName(n), {
        skinType: profile?.skinType,
        concerns: profile?.concerns,
      });
      applyFamilies(fake.families, n, s, families, acidSteps, retinoidSteps, bpoSteps, vitCSteps, copperSteps, exfoliantSteps);
      continue;
    }
    const a = analyzeProduct(p.ingredientsText, { skinType: profile?.skinType, concerns: profile?.concerns });
    applyFamilies(a.families, `${p.name} ${s.name}`.toLowerCase(), s, families, acidSteps, retinoidSteps, bpoSteps, vitCSteps, copperSteps, exfoliantSteps);
  }
  return { families, acidSteps, retinoidSteps, bpoSteps, vitCSteps, copperSteps, exfoliantSteps };
}

function inferInciFromName(n: string): string {
  const bits: string[] = [];
  if (/retinol|retinal|retinoid|adapalene/.test(n)) bits.push("Retinol");
  if (/\baha\b|glycolic|lactic|mandelic|peel/.test(n)) bits.push("Glycolic Acid");
  if (/\bbha\b|salicylic/.test(n)) bits.push("Salicylic Acid");
  if (/benzoyl|bpo/.test(n)) bits.push("Benzoyl Peroxide");
  if (/vitamin c|vit c|ascorb|brightening serum/.test(n)) bits.push("Ascorbic Acid");
  if (/copper/.test(n)) bits.push("Copper Tripeptide-1");
  if (/spf|sunscreen|sun protect/.test(n)) bits.push("Zinc Oxide");
  if (/niacinamide/.test(n)) bits.push("Niacinamide");
  return bits.join(", ");
}

function applyFamilies(
  f: ActiveFamilies,
  text: string,
  step: RoutineStep,
  agg: ActiveFamilies,
  acidSteps: RoutineStep[],
  retinoidSteps: RoutineStep[],
  bpoSteps: RoutineStep[],
  vitCSteps: RoutineStep[],
  copperSteps: RoutineStep[],
  exfoliantSteps: RoutineStep[],
) {
  agg.retinoid += f.retinoid;
  agg.aha += f.aha;
  agg.bha += f.bha;
  agg.bpo += f.bpo;
  agg.vitaminC += f.vitaminC;
  agg.copper += f.copper;
  agg.exfoliants += f.exfoliants;
  agg.spf += f.spf;
  agg.niacinamide = agg.niacinamide || f.niacinamide;
  agg.fragrance = agg.fragrance || f.fragrance;
  agg.dryingAlcohol = agg.dryingAlcohol || f.dryingAlcohol;
  if (f.retinoid > 0) retinoidSteps.push(step);
  if (f.aha + f.bha > 0) acidSteps.push(step);
  if (f.bpo > 0) bpoSteps.push(step);
  if (f.vitaminC > 0) vitCSteps.push(step);
  if (f.copper > 0) copperSteps.push(step);
  if (f.exfoliants > 0) exfoliantSteps.push(step);
  if (f.spf > 0 && !/spf|sunscreen|sun protect/.test(text)) agg.spf++;
}

function frequencyLabel(days: number[]): string {
  const n = new Set(days).size;
  if (n >= 7) return "every day";
  if (n === 1) return "once a week";
  if (n === 2) return "twice a week";
  return `${n} days a week`;
}

function contextFor(
  steps: RoutineStep[],
  pname: string,
  profile: Profile | null,
  ctx: RoutineContext | undefined,
): string[] {
  const out = [`Same ${pname} routine`];
  for (const s of steps) {
    const seen = out.some((line) => line.startsWith(`${s.name}: `));
    if (!seen) out.push(`${s.name}: ${frequencyLabel(s.days)}`);
  }
  if (profile?.skinType === "sensitive") out.push("Your profile marks your skin as sensitive");
  if (profile?.concerns?.includes("redness")) out.push("You listed redness as a focus area");
  if (ctx?.irritated) out.push("You marked your skin as feeling irritated right now");
  return out;
}

export function analyzeRoutine(
  steps: RoutineStep[],
  products: Product[],
  profile: Profile | null,
  ctx?: RoutineContext,
): RoutineNote[] {
  if (steps.length === 0) return [];
  const byId = new Map(products.map((p) => [p.id, p]));
  const notes: RoutineNote[] = [];
  const extraCaution = ctx?.irritated
    ? " Since your skin is feeling irritated right now, spacing these out or pausing until it settles is extra worthwhile."
    : "";

  for (const period of ["AM", "PM"] as Period[]) {
    const ps = orderedSteps(steps, period);
    if (ps.length === 0) continue;
    const c = collectFamilies(ps, byId, profile);
    const pname = period === "AM" ? "morning" : "evening";

    if (c.retinoidSteps.length > 0 && c.acidSteps.length > 0) {
      const involved = [...c.retinoidSteps, ...c.acidSteps];
      notes.push({
        level: "warn",
        kind: "precaution",
        sameShift: true,
        title: `Retinoid + acids in the ${pname}`,
        detail: `A precaution, not a hard rule: using them in the same ${pname} can stack irritation for some skin. Common practice is to alternate nights — e.g. retinoid on Mon/Wed/Fri and your exfoliant on Sunday — and keep SPF in your morning. If both are already well tolerated together, that's your call.${extraCaution}`,
        stepIds: involved.map((s) => s.id),
        context: contextFor(c.retinoidSteps.length ? c.retinoidSteps : involved, pname, profile, ctx),
      });
    }
    if (c.retinoidSteps.length > 0 && c.bpoSteps.length > 0) {
      const involved = [...c.retinoidSteps, ...c.bpoSteps];
      notes.push({
        level: "warn",
        kind: "precaution",
        sameShift: true,
        title: `Retinoid + benzoyl peroxide in the ${pname}`,
        detail: `These two can deactivate each other and irritate skin when layered in the same ${pname}. Common practice is benzoyl peroxide in the morning and your retinoid at night, or alternate nights.${extraCaution}`,
        stepIds: involved.map((s) => s.id),
        context: contextFor(c.retinoidSteps, pname, profile, ctx),
      });
    }
    if (c.families.aha > 0 && c.families.bha > 0) {
      notes.push({
        level: "warn",
        kind: "precaution",
        sameShift: true,
        title: `AHA + BHA together in the ${pname}`,
        detail: `Two exfoliating acids in one ${pname} can be a lot for some skin. Consider alternating evenings or picking one; frequency and concentration matter.${extraCaution}`,
        stepIds: c.acidSteps.map((s) => s.id),
        context: contextFor(c.acidSteps, pname, profile, ctx),
      });
    }
    if (c.retinoidSteps.length > 1) {
      notes.push({
        level: "warn",
        kind: "precaution",
        sameShift: true,
        title: `More than one retinoid in the ${pname}`,
        detail: `Common practice is one retinoid per shift. Doubling up rarely speeds things up — it mostly raises the odds of irritation.${extraCaution}`,
        stepIds: c.retinoidSteps.map((s) => s.id),
        context: contextFor(c.retinoidSteps, pname, profile, ctx),
      });
    }
    if (c.families.bpo > 0 && c.families.vitaminC > 0) {
      notes.push({
        level: "tip",
        kind: "tip",
        sameShift: true,
        title: `Vitamin C and benzoyl peroxide share the ${pname}`,
        detail: "Benzoyl peroxide can oxidise vitamin C. Consider vitamin C in the morning and benzoyl peroxide at night (or alternate days).",
        stepIds: [...c.vitCSteps, ...c.bpoSteps].map((s) => s.id),
        context: contextFor([...c.vitCSteps, ...c.bpoSteps], pname, profile, ctx),
      });
    }
    if (c.families.vitaminC > 0 && c.families.copper > 0) {
      notes.push({
        level: "tip",
        kind: "tip",
        sameShift: true,
        title: `Vitamin C + copper peptides in the ${pname}`,
        detail: "Many people use these on different shifts: vitamin C in the morning, copper peptides in the evening.",
        stepIds: [...c.vitCSteps, ...c.copperSteps].map((s) => s.id),
        context: contextFor([...c.vitCSteps, ...c.copperSteps], pname, profile, ctx),
      });
    }
    if (period === "AM" && c.retinoidSteps.length > 0) {
      notes.push({
        level: "warn",
        kind: "precaution",
        title: "A retinoid is on the morning shift",
        detail: `Retinoids are usually used at night because morning sun and irritation can be more noticeable. Consider moving it to PM and wearing SPF in the morning; if your skin tolerates it in the morning, that's your call.${extraCaution}`,
        stepIds: c.retinoidSteps.map((s) => s.id),
        context: contextFor(c.retinoidSteps, pname, profile, ctx),
      });
    }
    if (period === "AM" && c.families.exfoliants > 0 && c.families.spf === 0) {
      notes.push({
        level: "tip",
        kind: "tip",
        title: "Acids in the morning, no SPF in sight",
        detail: "Exfoliating acids can make skin more sun-sensitive. Consider adding an SPF step to your morning or moving the acid to your evening routine.",
        stepIds: c.exfoliantSteps.map((s) => s.id),
        context: contextFor(c.exfoliantSteps, pname, profile, ctx),
      });
    }
    if (c.families.exfoliants > 0 && period === "PM" && c.families.spf === 0) {
      const am = collectFamilies(orderedSteps(steps, "AM"), byId, profile);
      if (am.families.spf === 0) {
        notes.push({
          level: "tip",
          kind: "tip",
          title: "SPF-shaped hole in your morning",
          detail: "You're using exfoliating acids or a retinoid. Daily SPF is commonly recommended to protect skin while you use them.",
        });
      }
    }
    if (c.retinoidSteps.length > 0) {
      const hasDailyRetinoid = c.retinoidSteps.some((s) => s.days.length === 7);
      if (hasDailyRetinoid) {
        notes.push({
          level: "tip",
          kind: "tip",
          title: "Retinoid every night? Brave.",
          detail: "If you're new to it, 2–3 nights a week for the first month is a common starting pace. Moisturiser after, SPF every morning, and skip it while pregnant or breastfeeding.",
          stepIds: c.retinoidSteps.map((s) => s.id),
          context: contextFor(c.retinoidSteps, pname, profile, ctx),
        });
      }
    }
  }

  // Routine-level tips (not period specific)
  const hasMoisturizer = steps.some((s) => s.category === "moisturize");
  const hasCleanser = steps.some((s) => s.category === "cleanse");
  const hasSpf = steps.some((s) => s.category === "spf");
  if (!hasMoisturizer) {
    notes.push({ level: "tip", kind: "tip", title: "Moisturiser-shaped hole", detail: "A moisturiser is a step most skin types benefit from — especially alongside actives." });
  }
  if (!hasCleanser) {
    notes.push({ level: "tip", kind: "tip", title: "No cleanser yet", detail: "A gentle cleanser at night (and a splash of water in the morning is fine) keeps the rest working properly." });
  }
  if (!hasSpf) {
    notes.push({ level: "tip", kind: "tip", title: "No SPF yet", detail: "Daily SPF is a common recommendation for protecting skin and dark spots. Your future face will thank you." });
  }
  const hasWarning = notes.some((n) => n.level === "warn");
  if (!hasWarning) {
    notes.unshift({ level: "good", kind: "good", title: "No clashes spotted", detail: "No precautions flagged in your current setup. That's a good sign — your skin still has the final vote." });
  }
  // Stable dedupe by title
  const seen = new Set<string>();
  return notes.filter((n) => {
    if (seen.has(n.title)) return false;
    seen.add(n.title);
    return true;
  });
}

export interface RoutineTemplate {
  id: string;
  name: string;
  tagline: string;
  steps: {
    period: Period;
    name: string;
    category: StepCategory;
    days: number[];
    notes?: string;
  }[];
}

export const ROUTINE_TEMPLATES: RoutineTemplate[] = [
  {
    id: "bare-minimum",
    name: "Bare minimum",
    tagline: "Cleanse, moisturise, SPF. The non-negotiables.",
    steps: [
      { period: "AM", name: "Gentle cleanse", category: "cleanse", days: EVERY_DAY, notes: "A splash of water or a gentle cleanser." },
      { period: "AM", name: "Moisturiser", category: "moisturize", days: EVERY_DAY },
      { period: "AM", name: "SPF 30+", category: "spf", days: EVERY_DAY, notes: "Two finger-lengths. Every morning. Yes, even cloudy ones." },
      { period: "PM", name: "Cleanse", category: "cleanse", days: EVERY_DAY },
      { period: "PM", name: "Moisturiser", category: "moisturize", days: EVERY_DAY },
    ],
  },
  {
    id: "glow-getter",
    name: "Glow getter",
    tagline: "Brightening in the morning, hydration at night.",
    steps: [
      { period: "AM", name: "Gentle cleanse", category: "cleanse", days: EVERY_DAY },
      { period: "AM", name: "Vitamin C serum", category: "treat", days: EVERY_DAY, notes: "Start with 3–4 mornings a week if your skin is reactive." },
      { period: "AM", name: "Moisturiser", category: "moisturize", days: EVERY_DAY },
      { period: "AM", name: "SPF 30+", category: "spf", days: EVERY_DAY },
      { period: "PM", name: "Cleanse", category: "cleanse", days: EVERY_DAY },
      { period: "PM", name: "Hydrating serum", category: "treat", days: EVERY_DAY, notes: "Hyaluronic acid or glycerin — damp skin is your friend." },
      { period: "PM", name: "Moisturiser", category: "moisturize", days: EVERY_DAY },
    ],
  },
  {
    id: "breakout-busters",
    name: "Breakout busters",
    tagline: "Congestion-focused, without stripping your barrier.",
    steps: [
      { period: "AM", name: "Gentle cleanse", category: "cleanse", days: EVERY_DAY },
      { period: "AM", name: "Niacinamide serum", category: "treat", days: EVERY_DAY, notes: "Helps calm oiliness and redness." },
      { period: "AM", name: "Lightweight moisturiser", category: "moisturize", days: EVERY_DAY },
      { period: "AM", name: "SPF 30+ (oil-free)", category: "spf", days: EVERY_DAY },
      { period: "PM", name: "Gentle cleanse", category: "cleanse", days: EVERY_DAY },
      { period: "PM", name: "Salicylic acid (BHA) treatment", category: "treat", days: [1, 3, 5], notes: "Start Mon/Wed/Fri. Don't layer with retinoids or other acids." },
      { period: "PM", name: "Moisturiser", category: "moisturize", days: EVERY_DAY },
    ],
  },
  {
    id: "barrier-rehab",
    name: "Barrier rehab",
    tagline: "For skin that's had enough. Calm, hydrate, repeat.",
    steps: [
      { period: "AM", name: "Rinse with lukewarm water", category: "cleanse", days: EVERY_DAY, notes: "No cleanser needed if your skin feels tight in the morning." },
      { period: "AM", name: "Ceramide moisturiser", category: "moisturize", days: EVERY_DAY },
      { period: "AM", name: "Mineral SPF 30+", category: "spf", days: EVERY_DAY },
      { period: "PM", name: "Gentle, non-foaming cleanser", category: "cleanse", days: EVERY_DAY },
      { period: "PM", name: "Barrier repair cream", category: "moisturize", days: EVERY_DAY, notes: "Ceramides, panthenol, squalane — whatever your skin likes." },
      { period: "PM", name: "Face oil or occlusive", category: "oil", days: [0, 2, 4, 6], notes: "A thin layer on top to seal it all in." },
    ],
  },
];

export function templateToSteps(template: RoutineTemplate, now = Date.now()): RoutineStep[] {
  return template.steps.map((s, i) => ({
    id: `tpl-${template.id}-${now.toString(36)}-${i}`,
    period: s.period,
    name: s.name,
    category: s.category,
    days: [...s.days],
    notes: s.notes,
    createdAt: now + i,
    updatedAt: now + i,
  }));
}

/** Turn a template into a week of plausible demo history? Not used in prod. */

export function stepCategoryFromProduct(category: string): StepCategory {
  switch (category) {
    case "cleanser":
      return "cleanse";
    case "toner":
      return "tone";
    case "treatment":
      return "treat";
    case "eye":
      return "eye";
    case "moisturizer":
      return "moisturize";
    case "sunscreen":
      return "spf";
    case "oil":
      return "oil";
    case "mask":
      return "mask";
    default:
      return "treat";
  }
}

export function buildIcs(steps: RoutineStep[], profileName?: string): string {
  const lines: string[] = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Cheeky//Skincare Reminders//EN", "CALSCALE:GREGORIAN"];
  const dayMap = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
  for (const period of ["AM", "PM"] as Period[]) {
    const ps = orderedSteps(steps, period);
    if (ps.length === 0) continue;
    const time = ps.find((s) => s.time)?.time || (period === "AM" ? "08:00" : "21:00");
    const [hh, mm] = time.split(":").map((x) => Number(x) || 0);
    // Find the days where at least one step in this period is scheduled
    const days = new Set<number>();
    for (const s of ps) for (const d of s.days) days.add(d);
    if (days.size === 0) continue;
    const start = nextOccurrence(days, hh, mm);
    const fmt = (d: Date) =>
      `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}T${String(d.getUTCHours()).padStart(2, "0")}${String(d.getUTCMinutes()).padStart(2, "0")}00Z`;
    const end = new Date(start.getTime() + 10 * 60000);
    const byDay = dayMap.map((d, i) => (days.has(i) ? d : "")).filter(Boolean).join(",");
    lines.push(
      "BEGIN:VEVENT",
      `UID:cheeky-${period.toLowerCase()}-${period === "AM" ? "am" : "pm"}@cheeky.app`,
      `DTSTAMP:${fmt(new Date())}`,
      `DTSTART:${fmt(start)}`,
      `DTEND:${fmt(end)}`,
      `RRULE:FREQ=WEEKLY;BYDAY=${byDay}`,
      `SUMMARY:Cheeky ${period} skincare (${ps.length} step${ps.length === 1 ? "" : "s"})`,
      `DESCRIPTION:${ps.map((s) => `• ${s.name}`).join("\\n")}${profileName ? `\\n\\n— ${profileName}'s Cheeky routine` : ""}`,
      "BEGIN:VALARM",
      "TRIGGER:-PT5M",
      "ACTION:DISPLAY",
      "DESCRIPTION:Skincare o'clock",
      "END:VALARM",
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.join("\r\n") + "\r\n";
}

function nextOccurrence(days: Set<number>, hh: number, mm: number): Date {
  const now = new Date();
  for (let i = 0; i < 8; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, hh, mm, 0, 0);
    if (days.has(d.getDay()) && d.getTime() > now.getTime()) return d;
  }
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, hh, mm, 0, 0);
}
