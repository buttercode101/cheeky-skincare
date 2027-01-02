import { describe, expect, it, vi } from "vitest";
import {
  ROUTINE_TEMPLATES,
  adherenceStats,
  analyzeRoutine,
  buildIcs,
  computeStreak,
  dayAdherence,
  logDoneCount,
  orderedSteps,
  stepsForDate,
  templateToSteps,
  toggleStepLog,
} from "@/lib/routine";
import { shiftKey, todayKey } from "@/lib/format";
import type { Product, Profile, RoutineLog, RoutineStep } from "@/lib/types";

const profile: Profile = { name: "Test", skinType: "combination", concerns: ["breakouts"], createdAt: 1, updatedAt: 1 };

function step(partial: Partial<RoutineStep> & { id: string; name: string; period: "AM" | "PM"; category: RoutineStep["category"] }): RoutineStep {
  return {
    days: [0, 1, 2, 3, 4, 5, 6],
    createdAt: 1000,
    updatedAt: 1000,
    ...partial,
  };
}

function product(id: string, name: string, ingredientsText: string): Product {
  return {
    id,
    name,
    brand: "Test",
    category: "treatment",
    ingredientsText,
    source: "manual",
    createdAt: 1,
    updatedAt: 1,
  };
}

describe("routine ordering and schedules", () => {
  const steps: RoutineStep[] = [
    step({ id: "moist", name: "Moisturiser", period: "AM", category: "moisturize", createdAt: 5 }),
    step({ id: "spf", name: "SPF", period: "AM", category: "spf", createdAt: 3 }),
    step({ id: "cleanse", name: "Cleanse", period: "AM", category: "cleanse", createdAt: 9 }),
    step({ id: "serum", name: "Serum", period: "AM", category: "treat", createdAt: 1 }),
    step({ id: "night", name: "Night cream", period: "PM", category: "moisturize" }),
  ];

  it("orders steps by category order, then creation time", () => {
    expect(orderedSteps(steps, "AM").map((s) => s.id)).toEqual(["cleanse", "serum", "moist", "spf"]);
  });

  it("filters by weekday for the requested date", () => {
    // 2026-12-31 is a Thursday (4).
    const key = "2026-12-31";
    const mwf = step({ id: "acid", name: "BHA", period: "PM", category: "treat", days: [1, 3, 5] });
    expect(stepsForDate([mwf], key, "PM")).toHaveLength(0);
    expect(stepsForDate([mwf], "2026-12-30", "PM")).toHaveLength(1); // Wednesday
    expect(stepsForDate(steps, key, "AM").map((s) => s.id)).toEqual(["cleanse", "serum", "moist", "spf"]);
  });

  it("toggling a step on and off is reversible and stamps timestamps", () => {
    const on = toggleStepLog(undefined, "AM", "cleanse", 5000);
    expect(on.dateKey).toBe(todayKey());
    expect(on.am.cleanse).toBe(5000);
    expect(logDoneCount(on, "AM", ["cleanse", "serum"])).toBe(1);
    const off = toggleStepLog(on, "AM", "cleanse", 6000);
    expect(off.am.cleanse).toBeUndefined();
    expect(off.pm).toEqual({});
    expect(off.updatedAt).toBe(6000);
    // does not mutate the original
    expect(on.am.cleanse).toBe(5000);
  });
});

describe("streaks and adherence", () => {
  const daily = [
    step({ id: "am", name: "AM", period: "AM", category: "cleanse" }),
    step({ id: "pm", name: "PM", period: "PM", category: "cleanse" }),
  ];
  const today = "2026-12-31";

  const logFor = (key: string, done: string[]): RoutineLog => ({
    dateKey: key,
    am: done.includes("am") ? { am: 1 } : {},
    pm: done.includes("pm") ? { pm: 1 } : {},
    updatedAt: 1,
  });

  it("counts consecutive days with at least one ticked step", () => {
    const logs: Record<string, RoutineLog> = {
      [today]: logFor(today, ["am"]),
      [shiftKey(today, -1)]: logFor(shiftKey(today, -1), ["pm"]),
      [shiftKey(today, -2)]: logFor(shiftKey(today, -2), ["am", "pm"]),
      [shiftKey(today, -4)]: logFor(shiftKey(today, -4), ["am"]),
    };
    expect(computeStreak(logs, daily, today)).toBe(3);
  });

  it("does not break a streak just because today isn't logged yet", () => {
    const logs: Record<string, RoutineLog> = {
      [shiftKey(today, -1)]: logFor(shiftKey(today, -1), ["am"]),
      [shiftKey(today, -2)]: logFor(shiftKey(today, -2), ["am"]),
    };
    expect(computeStreak(logs, daily, today)).toBe(2);
  });

  it("skips rest days without breaking the streak", () => {
    const restSteps = [step({ id: "mon", name: "Mon only", period: "PM", category: "mask", days: [1] })];
    // 2026-12-31 Thu, 2026-12-28 Mon. Tick Mon only.
    const logs: Record<string, RoutineLog> = {
      "2026-12-28": { dateKey: "2026-12-28", am: {}, pm: { mon: 1 }, updatedAt: 1 },
    };
    expect(computeStreak(logs, restSteps, today)).toBe(1);
  });

  it("reports a zero streak with no logs or no steps", () => {
    expect(computeStreak({}, daily, today)).toBe(0);
    expect(computeStreak({ [today]: logFor(today, ["am"]) }, [], today)).toBe(0);
  });

  it("computes day adherence and 30-day stats for scheduled days only", () => {
    const logs: Record<string, RoutineLog> = {
      [today]: logFor(today, ["am", "pm"]),
      [shiftKey(today, -1)]: logFor(shiftKey(today, -1), ["am"]),
    };
    const day = dayAdherence(today, daily, logs[today]);
    expect(day.scheduled).toBe(2);
    expect(day.done).toBe(2);
    expect(day.ratio).toBe(1);
    expect(day.rest).toBe(false);
    const stats = adherenceStats(3, logs, daily, today);
    expect(stats.done).toBe(3);
    expect(stats.scheduled).toBe(6);
    expect(stats.rate).toBeCloseTo(0.5);
    expect(stats.fullDays).toBe(1);
    expect(stats.activeDays).toBe(3);
  });

  it("treats days with nothing scheduled as rest days", () => {
    const d = dayAdherence("2026-12-31", [step({ id: "sun", name: "Sunday mask", period: "PM", category: "mask", days: [0] })], undefined);
    expect(d.rest).toBe(true);
    expect(d.scheduled).toBe(0);
    expect(d.ratio).toBe(0);
  });
});

describe("clash analysis", () => {
  it("detects retinoid + acid in the same shift and suggests alternating", () => {
    const steps = [
      step({ id: "ret", name: "Retinol serum", period: "PM", category: "treat" }),
      step({ id: "bha", name: "BHA toner", period: "PM", category: "tone" }),
    ];
    const notes = analyzeRoutine(steps, [], profile);
    const clash = notes.find((n) => /retinoid.*acid/i.test(n.title));
    expect(clash).toBeDefined();
    expect(clash?.level).toBe("warn");
    expect(clash?.detail).toMatch(/alternate/i);
  });

  it("uses linked product ingredients for sharper checks", () => {
    const p = product("p1", "Calm serum", "Aqua, Retinol, Glycolic Acid");
    const steps = [step({ id: "s1", name: "Step one", period: "PM", category: "treat", productId: "p1" })];
    const notes = analyzeRoutine(steps, [p], profile);
    expect(notes.some((n) => n.level === "warn" && /retinoid/i.test(n.title))).toBe(true);
  });

  it("does not flag retinoid and acid when they live in different shifts", () => {
    const steps = [
      step({ id: "ret", name: "Retinol", period: "PM", category: "treat" }),
      step({ id: "acid", name: "Glycolic acid", period: "AM", category: "treat" }),
      step({ id: "spf", name: "SPF 50", period: "AM", category: "spf" }),
      step({ id: "moist", name: "Moisturiser", period: "PM", category: "moisturize" }),
      step({ id: "cleanse", name: "Cleanser", period: "AM", category: "cleanse" }),
    ];
    const notes = analyzeRoutine(steps, [], profile);
    expect(notes.some((n) => n.level === "warn" && /retinoid \+ acids/i.test(n.title))).toBe(false);
  });

  it("flags missing SPF, moisturiser and cleanser, and congratulates a clean routine", () => {
    const empty = analyzeRoutine([step({ id: "s", name: "Serum", period: "AM", category: "treat" })], [], profile);
    expect(empty.some((n) => /Moisturiser-shaped/i.test(n.title))).toBe(true);
    expect(empty.some((n) => /No cleanser/i.test(n.title))).toBe(true);
    expect(empty.some((n) => /No SPF/i.test(n.title))).toBe(true);

    const complete = analyzeRoutine(
      [
        step({ id: "c", name: "Cleanser", period: "AM", category: "cleanse" }),
        step({ id: "m", name: "Moisturiser", period: "AM", category: "moisturize" }),
        step({ id: "spf", name: "SPF 50", period: "AM", category: "spf" }),
        step({ id: "pm", name: "Night moisturiser", period: "PM", category: "moisturize" }),
      ],
      [],
      profile,
    );
    expect(complete[0].level).toBe("good");
    expect(complete.some((n) => n.level === "warn")).toBe(false);
  });

  it("returns no notes for an empty routine", () => {
    expect(analyzeRoutine([], [], profile)).toEqual([]);
  });

  it("frames warnings as precautions with frequency and sensitivity context", () => {
    const steps = [
      step({ id: "ret", name: "Retinol serum", period: "PM", category: "treat", days: [1, 3, 5] }),
      step({ id: "acid", name: "Glycolic toner", period: "PM", category: "tone", days: [0, 2, 4] }),
    ];
    const sensitive: Profile = { ...profile, skinType: "sensitive", concerns: ["redness"] };
    const notes = analyzeRoutine(steps, [], sensitive);
    const clash = notes.find((n) => /retinoid.*acid/i.test(n.title));
    expect(clash?.kind).toBe("precaution");
    expect(clash?.sameShift).toBe(true);
    expect(clash?.detail).toMatch(/precaution/i);
    expect(clash?.detail).toMatch(/not a hard rule/i);
    expect(clash?.context).toEqual(
      expect.arrayContaining([
        "Same evening routine",
        "Retinol serum: 3 days a week",
        "Your profile marks your skin as sensitive",
        "You listed redness as a focus area",
      ]),
    );
  });

  it("adds user-irritation context only when the user says their skin is irritated", () => {
    const steps = [
      step({ id: "ret", name: "Retinol", period: "PM", category: "treat" }),
      step({ id: "bha", name: "BHA toner", period: "PM", category: "tone" }),
    ];
    const calm = analyzeRoutine(steps, [], profile);
    const irritated = analyzeRoutine(steps, [], profile, { irritated: true });
    expect(calm.find((n) => n.level === "warn")?.detail).not.toMatch(/feeling irritated/i);
    const note = irritated.find((n) => n.level === "warn");
    expect(note?.detail).toMatch(/feeling irritated right now/i);
    expect(note?.context).toContain("You marked your skin as feeling irritated right now");
  });
});

describe("templates and calendar export", () => {
  it("turns every template into valid routine steps", () => {
    expect(ROUTINE_TEMPLATES.length).toBeGreaterThanOrEqual(4);
    for (const tpl of ROUTINE_TEMPLATES) {
      const steps = templateToSteps(tpl, 1000);
      expect(steps).toHaveLength(tpl.steps.length);
      expect(new Set(steps.map((s) => s.id)).size).toBe(steps.length);
      for (const s of steps) {
        expect(s.days.length).toBeGreaterThan(0);
        expect(s.createdAt).toBeGreaterThanOrEqual(1000);
        expect(["AM", "PM"]).toContain(s.period);
      }
    }
  });

  it("builds a valid recurring VCALENDAR for AM and PM", () => {
    const steps = templateToSteps(ROUTINE_TEMPLATES[0], 1000);
    const ics = buildIcs(steps, "Sam");
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("END:VCALENDAR");
    expect(ics).toContain("BEGIN:VEVENT");
    expect((ics.match(/BEGIN:VEVENT/g) || []).length).toBe(2);
    expect(ics).toContain("RRULE:FREQ=WEEKLY;BYDAY=SU,MO,TU,WE,TH,FR,SA");
    expect(ics).toContain("BEGIN:VALARM");
    expect(ics).toContain("Sam");
    // every line ends with CRLF
    expect(ics.endsWith("\r\n")).toBe(true);
  });

  it("returns an empty calendar when no steps exist", () => {
    const ics = buildIcs([]);
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).not.toContain("BEGIN:VEVENT");
  });

  it("doesn't touch Date.now-dependent helpers unpredictably (smoke)", () => {
    const spy = vi.spyOn(Date, "now").mockReturnValue(123456789);
    const steps = templateToSteps(ROUTINE_TEMPLATES[0]);
    expect(steps[0].createdAt).toBeGreaterThanOrEqual(123456789);
    spy.mockRestore();
  });
});
