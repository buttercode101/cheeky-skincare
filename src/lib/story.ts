import { adherenceStats, computeStreak } from "./routine";
import { buildShelf, shelfHeadline, type ShelfSummary } from "./shelf";
import { formatShort, scheduleLabel, toKey } from "./format";
import type { FeelingLog, PhotoEntry, Product, RoutineLog, RoutineStep } from "./types";

/**
 * Connected progress story.
 *
 * Collects check-ins, routine changes, shelf changes and notes into one
 * chronological timeline, plus short "threads" that describe what happened.
 * Deliberately descriptive: it never claims that a product, routine step or
 * habit caused a change in any photo score.
 */

export type StoryTone = "neutral" | "good" | "watch";

export interface StoryEvent {
  id: string;
  type: "checkin" | "routine" | "product" | "mood";
  at: number;
  dateKey: string;
  title: string;
  detail: string;
  meta?: string;
  tone: StoryTone;
}

export interface StoryThread {
  id: "checkins" | "routine" | "shelf" | "notes";
  label: string;
  text: string;
  tone: StoryTone;
}

export interface ProgressStory {
  events: StoryEvent[];
  threads: StoryThread[];
  connections: string[];
  shelf: ShelfSummary;
}

export interface ProgressStoryInput {
  photos: PhotoEntry[];
  products: Product[];
  steps: RoutineStep[];
  logs: Record<string, RoutineLog>;
  feelings: FeelingLog[];
  today?: string;
}

function keyFor(at: number): string {
  return toKey(new Date(at));
}

function atForDateKey(dateKey: string): number {
  return new Date(`${dateKey}T12:00:00`).getTime();
}

function quoteNote(note: string | undefined): string {
  const trimmed = note?.trim();
  return trimmed ? ` — “${trimmed}”` : "";
}

export function buildProgressStory(input: ProgressStoryInput): ProgressStory {
  const { photos, products, steps, logs, feelings } = input;
  const today = input.today || toKey(new Date());
  const events: StoryEvent[] = [];

  for (const p of photos) {
    const at = p.createdAt || atForDateKey(p.dateKey);
    events.push({
      id: `photo:${p.id}`,
      type: "checkin",
      at,
      dateKey: p.dateKey,
      title: "Photo check-in",
      detail: `Overall visual estimate ${p.overall}/100${quoteNote(p.note)}`,
      meta: `Photo confidence ${Math.round(p.analysis.confidence * 100)}% · ${p.analysis.lighting} lighting`,
      tone: p.analysis.confidence < 0.65 ? "watch" : "neutral",
    });
  }

  for (const s of steps) {
    const isUpdate = s.updatedAt - s.createdAt > 1500;
    const at = isUpdate ? s.updatedAt : s.createdAt;
    events.push({
      id: `step:${s.id}:${isUpdate ? "updated" : "added"}`,
      type: "routine",
      at,
      dateKey: keyFor(at),
      title: isUpdate ? "Routine step changed" : "Added to routine",
      detail: `${s.period} · ${s.name} (${scheduleLabel(s.days)})`,
      tone: "neutral",
    });
  }

  for (const p of products) {
    events.push({
      id: `product:${p.id}:added`,
      type: "product",
      at: p.createdAt,
      dateKey: keyFor(p.createdAt),
      title: "Added to shelf",
      detail: `${p.brand ? `${p.brand} · ` : ""}${p.name}`,
      tone: "neutral",
    });
    if (p.shelfStatus) {
      const statusAt = Math.max(p.statusUpdatedAt || p.updatedAt || p.createdAt, p.createdAt);
      const statusLabel: Record<string, string> = {
        using: "Using",
        trial: "Trying out",
        paused: "Paused",
        finished: "Finished",
        stopped: "Stopped",
      };
      const reason = p.statusNote?.trim();
      events.push({
        id: `product:${p.id}:status:${p.shelfStatus}`,
        type: "product",
        at: statusAt,
        dateKey: keyFor(statusAt),
        title: `Marked ${statusLabel[p.shelfStatus]?.toLowerCase() || p.shelfStatus}`,
        detail: `${p.name}${reason ? ` — “${reason}”` : ""}`,
        tone: p.shelfStatus === "stopped" || p.shelfStatus === "paused" ? "watch" : p.shelfStatus === "using" ? "good" : "neutral",
      });
    }
  }

  for (const f of feelings) {
    const at = f.updatedAt || atForDateKey(f.dateKey);
    events.push({
      id: `mood:${f.dateKey}`,
      type: "mood",
      at,
      dateKey: f.dateKey,
      title: "Mood logged",
      detail: `Feeling ${f.mood}/5${quoteNote(f.note)}`,
      tone: f.mood <= 2 ? "watch" : f.mood >= 4 ? "good" : "neutral",
    });
  }

  events.sort((a, b) => b.at - a.at || a.id.localeCompare(b.id));

  const asc = [...photos].sort((a, b) => a.createdAt - b.createdAt);
  const latest = asc[asc.length - 1];
  const first = asc[0];
  const threads: StoryThread[] = [];

  // Check-in thread
  if (asc.length === 0) {
    threads.push({ id: "checkins", label: "Check-ins", text: "No photo check-ins yet. The timeline starts when you take one.", tone: "neutral" });
  } else if (asc.length === 1) {
    threads.push({
      id: "checkins",
      label: "Check-ins",
      text: `1 check-in on ${formatShort(first.dateKey)} (overall visual estimate ${first.overall}/100). Add another in similar light to give the trend something to compare.`,
      tone: "neutral",
    });
  } else {
    const delta = latest.overall - first.overall;
    const dir = delta > 0 ? `up ${delta}` : delta < 0 ? `down ${Math.abs(delta)}` : "unchanged";
    threads.push({
      id: "checkins",
      label: "Check-ins",
      text: `${asc.length} check-ins from ${formatShort(first.dateKey)} to ${formatShort(latest.dateKey)}. The overall visual estimate went from ${first.overall} to ${latest.overall} (${dir}). Lighting, angle and camera processing all affect it — this is a description, not proof of anything causing it.`,
      tone: delta > 0 ? "good" : delta < 0 ? "watch" : "neutral",
    });
  }

  // Routine thread
  const stats = adherenceStats(30, logs, steps, today);
  const streak = computeStreak(logs, steps, today);
  if (steps.length === 0) {
    threads.push({ id: "routine", label: "Routine", text: "No routine steps yet. Add one or two and consistency will show up here.", tone: "neutral" });
  } else if (stats.scheduled === 0) {
    threads.push({ id: "routine", label: "Routine", text: `${steps.length} routine step${steps.length === 1 ? "" : "s"} set up, nothing scheduled in the last 30 days.`, tone: "neutral" });
  } else {
    const rate = Math.round(stats.rate * 100);
    threads.push({
      id: "routine",
      label: "Routine",
      text: `${rate}% of scheduled steps ticked in the last 30 days (${stats.done}/${stats.scheduled})${streak > 0 ? `, with a ${streak}-day streak` : ""}. ${steps.length} step${steps.length === 1 ? "" : "s"} in your routine. Ticking a step is a record of what you did, not a score of your worth.`,
      tone: rate >= 70 ? "good" : "neutral",
    });
  }

  // Shelf thread
  const shelf = buildShelf(products, steps);
  if (shelf.entries.length === 0) {
    threads.push({ id: "shelf", label: "Shelf", text: "Nothing on your shelf yet. Saved products and their status show up here.", tone: "neutral" });
  } else {
    const reasons = shelf.stopped
      .filter((e) => e.reason)
      .slice(0, 3)
      .map((e) => `${e.product.name} (${e.reason})`);
    threads.push({
      id: "shelf",
      label: "Shelf",
      text: `${shelfHeadline(shelf)}.${reasons.length ? ` You noted why: ${reasons.join("; ")}.` : shelf.stopped.length ? " Add a short reason when you stop or pause something — future you will thank you." : ""}`.trim(),
      tone: shelf.counts.stopped > 0 || shelf.counts.paused > 0 ? "watch" : "neutral",
    });
  }

  // Notes & mood thread
  const photoNotes = asc.filter((p) => p.note?.trim());
  const moodNotes = feelings.filter((f) => f.note?.trim());
  if (photoNotes.length === 0 && moodNotes.length === 0 && feelings.length === 0) {
    threads.push({ id: "notes", label: "Notes & mood", text: "No notes or mood logs yet. A few words on a check-in make the timeline much easier to read later.", tone: "neutral" });
  } else {
    const latestMood = [...feelings].sort((a, b) => b.updatedAt - a.updatedAt)[0];
    const latestPhotoNote = photoNotes[photoNotes.length - 1];
    const bits: string[] = [];
    if (feelings.length) {
      bits.push(`${feelings.length} mood day${feelings.length === 1 ? "" : "s"} logged${latestMood ? ` (latest ${latestMood.mood}/5${quoteNote(latestMood.note)})` : ""}`);
    }
    if (photoNotes.length) {
      bits.push(`notes on ${photoNotes.length} check-in${photoNotes.length === 1 ? "" : "s"}${latestPhotoNote ? ` (latest “${latestPhotoNote.note!.trim()}”)` : ""}`);
    }
    threads.push({ id: "notes", label: "Notes & mood", text: `${bits.join(" · ")}.`, tone: "neutral" });
  }

  // Neutral "nearby in time" connections — explicitly not causal.
  const connections: string[] = [];
  const changeEvents = events
    .filter((e) => e.type === "product" || e.type === "routine")
    .sort((a, b) => a.at - b.at);
  for (const ev of changeEvents) {
    if (connections.length >= 3) break;
    const nextCheckin = asc.find((p) => {
      const at = p.createdAt || atForDateKey(p.dateKey);
      return at > ev.at && at - ev.at <= 14 * 86400000;
    });
    if (!nextCheckin) continue;
    const nAt = nextCheckin.createdAt || atForDateKey(nextCheckin.dateKey);
    const days = Math.max(1, Math.round((nAt - ev.at) / 86400000));
    connections.push(
      `You logged “${ev.title.toLowerCase()}: ${ev.detail}” on ${formatShort(ev.dateKey)}, and your next check-in ${days === 1 ? "the next day" : `${days} days later`} (${formatShort(nextCheckin.dateKey)}) had an overall visual estimate of ${nextCheckin.overall}/100. They sit close together on the timeline — that's timing, not evidence that one caused the other.`,
    );
  }

  return { events, threads, connections, shelf };
}
