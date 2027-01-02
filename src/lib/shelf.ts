import { SHELF_STATUSES, type Product, type RoutineStep, type ShelfStatus } from "./types";

export interface ShelfStatusMeta {
  label: string;
  tone: "good" | "info" | "caution" | "neutral";
  blurb: string;
  placeholder: string;
}

export const SHELF_STATUS_META: Record<ShelfStatus, ShelfStatusMeta> = {
  using: {
    label: "Using",
    tone: "good",
    blurb: "In your current rotation.",
    placeholder: "e.g. in my daily AM routine",
  },
  trial: {
    label: "Trying out",
    tone: "info",
    blurb: "Patch-testing or easing in.",
    placeholder: "e.g. patch testing for a week",
  },
  paused: {
    label: "Paused",
    tone: "neutral",
    blurb: "Taking a break for now.",
    placeholder: "e.g. pausing while my skin calms down",
  },
  finished: {
    label: "Finished",
    tone: "neutral",
    blurb: "Used up.",
    placeholder: "e.g. ran out, would repurchase",
  },
  stopped: {
    label: "Stopped",
    tone: "caution",
    blurb: "Not using it anymore.",
    placeholder: "e.g. felt stingy / broke me out",
  },
};

export interface ShelfEntry {
  product: Product;
  /** Explicit status, or "unset" for products saved before statuses existed. */
  status: ShelfStatus | "unset";
  label: string;
  /** Why — from the user's status note if they wrote one. */
  reason?: string;
  linkedSteps: RoutineStep[];
  inRoutine: boolean;
  statusUpdatedAt: number;
}

export interface ShelfSummary {
  entries: ShelfEntry[];
  counts: Record<ShelfStatus | "unset", number>;
  /** Products currently in use or on trial. */
  active: ShelfEntry[];
  /** Products whose owner said they stopped, paused or finished them. */
  stopped: ShelfEntry[];
  /** Saved but not linked to the routine. */
  unlinked: ShelfEntry[];
}

export function buildShelf(products: Product[], steps: RoutineStep[]): ShelfSummary {
  const counts: Record<ShelfStatus | "unset", number> = {
    using: 0,
    trial: 0,
    paused: 0,
    finished: 0,
    stopped: 0,
    unset: 0,
  };
  const entries: ShelfEntry[] = products.map((product) => {
    const linkedSteps = steps.filter((s) => s.productId === product.id);
    const inRoutine = linkedSteps.length > 0;
    let status: ShelfStatus | "unset" = product.shelfStatus && (SHELF_STATUSES as readonly string[]).includes(product.shelfStatus)
      ? product.shelfStatus
      : "unset";
    // No explicit status yet? A product linked to the routine is being used.
    if (status === "unset" && inRoutine) status = "using";
    counts[status]++;
    const label =
      status === "unset"
        ? inRoutine
          ? "In routine"
          : "On shelf"
        : SHELF_STATUS_META[status].label;
    return {
      product,
      status,
      label,
      reason: product.statusNote?.trim() || undefined,
      linkedSteps,
      inRoutine,
      statusUpdatedAt: product.statusUpdatedAt || product.updatedAt || product.createdAt,
    };
  });
  entries.sort((a, b) => b.statusUpdatedAt - a.statusUpdatedAt || a.product.name.localeCompare(b.product.name));
  return {
    entries,
    counts,
    active: entries.filter((e) => e.status === "using" || e.status === "trial"),
    stopped: entries.filter((e) => e.status === "stopped" || e.status === "paused" || e.status === "finished"),
    unlinked: entries.filter((e) => !e.inRoutine && e.status === "unset"),
  };
}

/** One-line human summary of shelf counts, e.g. "2 using, 1 stopped". */
export function shelfHeadline(summary: ShelfSummary): string {
  const bits: string[] = [];
  if (summary.counts.using) bits.push(`${summary.counts.using} using`);
  if (summary.counts.trial) bits.push(`${summary.counts.trial} trying out`);
  if (summary.counts.paused) bits.push(`${summary.counts.paused} paused`);
  if (summary.counts.finished) bits.push(`${summary.counts.finished} finished`);
  if (summary.counts.stopped) bits.push(`${summary.counts.stopped} stopped`);
  if (summary.counts.unset) bits.push(`${summary.counts.unset} on the shelf`);
  return bits.length ? bits.join(" · ") : "Nothing saved yet";
}
