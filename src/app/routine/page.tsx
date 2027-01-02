"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Bell,
  BellRing,
  CalendarPlus,
  Check,
  ChevronRight,
  Clock,
  Droplets,
  Heart,
  Info,
  ListChecks,
  Plus,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Sun,
  Moon,
  Target,
  Wand2,
  type LucideIcon,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import RoutineStepSheet from "@/components/RoutineStepSheet";
import { StepGlyph } from "@/components/StepGlyph";
import {
  Confetti,
  EmptyState,
  Notice,
  SectionTitle,
  Sheet,
  Skeleton,
  Stat,
} from "@/components/ui";
import {
  ROUTINE_TEMPLATES,
  STEP_META,
  analyzeRoutine,
  buildIcs,
  computeStreak,
  orderedSteps,
  stepsForDate,
  templateToSteps,
} from "@/lib/routine";
import { downloadText } from "@/lib/export";
import { dayName, formatClock, scheduleLabel, todayKey } from "@/lib/format";
import type { Period, RoutineStep, StepCategory } from "@/lib/types";

const TEMPLATE_ICONS: Record<string, LucideIcon> = {
  "bare-minimum": Droplets,
  "glow-getter": Sparkles,
  "breakout-busters": Target,
  "barrier-rehab": Heart,
};

function TemplateGlyph({ id, size = 20 }: { id: string; size?: number }) {
  const Icon = TEMPLATE_ICONS[id] || Sparkles;
  return <Icon size={size} strokeWidth={1.8} aria-hidden="true" />;
}

export default function RoutinePage() {
  const { ready, profile, products, steps, logs, addSteps, toggleStep, toast } = useApp();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<RoutineStep | null>(null);
  const [defaultPeriod, setDefaultPeriod] = useState<Period>("AM");
  const [defaultCategory, setDefaultCategory] = useState<StepCategory | undefined>(undefined);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [confirmTemplate, setConfirmTemplate] = useState<string | null>(null);
  const [fire, setFire] = useState(0);
  const [notifStatus, setNotifStatus] = useState<NotificationPermission | "unsupported">("default");
  const [irritated, setIrritated] = useState(false);
  const today = todayKey();

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("Notification" in window)) setNotifStatus("unsupported");
    else setNotifStatus(Notification.permission);
    try {
      setIrritated(window.localStorage.getItem("cheeky.routine.irritated") === "1");
    } catch {
      /* ignore */
    }
  }, []);

  const toggleIrritated = (on: boolean) => {
    setIrritated(on);
    try {
      if (on) window.localStorage.setItem("cheeky.routine.irritated", "1");
      else window.localStorage.removeItem("cheeky.routine.irritated");
    } catch {
      /* ignore */
    }
  };

  const amSteps = useMemo(() => orderedSteps(steps, "AM"), [steps]);
  const pmSteps = useMemo(() => orderedSteps(steps, "PM"), [steps]);

  const todayAm = useMemo(() => stepsForDate(steps, today, "AM"), [steps, today]);
  const todayPm = useMemo(() => stepsForDate(steps, today, "PM"), [steps, today]);
  const log = logs[today];
  const amIds = todayAm.map((s) => s.id);
  const pmIds = todayPm.map((s) => s.id);
  const amDone = amIds.filter((id) => log && typeof log.am[id] === "number").length;
  const pmDone = pmIds.filter((id) => log && typeof log.pm[id] === "number").length;
  const total = amIds.length + pmIds.length;
  const done = amDone + pmDone;
  const allDone = total > 0 && done === total;

  const notes = useMemo(() => analyzeRoutine(steps, products, profile, { irritated }), [steps, products, profile, irritated]);
  const warnings = notes.filter((n) => n.level === "warn");
  const streak = useMemo(() => computeStreak(logs, steps, today), [logs, steps, today]);

  const onToggle = async (period: Period, stepId: string) => {
    const map = period === "AM" ? log?.am : log?.pm;
    const wasDone = !!(map && typeof map[stepId] === "number");
    await toggleStep(today, period, stepId);
    if (!wasDone && total > 0 && done + 1 === total) {
      setFire((x) => x + 1);
      toast("Routine complete. Go forth and glow (moderately).", "success");
    }
  };

  const openAdd = (period: Period, category?: StepCategory) => {
    setEditing(null);
    setDefaultPeriod(period);
    setDefaultCategory(category);
    setSheetOpen(true);
  };

  const openEdit = (step: RoutineStep) => {
    setEditing(step);
    setSheetOpen(true);
  };

  const onTemplate = async (templateId: string) => {
    const tpl = ROUTINE_TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return;
    if (steps.length > 0 && confirmTemplate !== templateId) {
      setConfirmTemplate(templateId);
      return;
    }
    const list = templateToSteps(tpl);
    await addSteps(list);
    setConfirmTemplate(null);
    setTemplatesOpen(false);
    toast(`“${tpl.name}” added — ${list.length} steps. Tweak anything you like.`, "success");
  };

  const downloadIcs = () => {
    if (steps.length === 0) {
      toast("Add at least one step first, then grab your calendar reminder.", "default");
      return;
    }
    const ics = buildIcs(steps, profile.name || undefined);
    downloadText(ics, "cheeky-skincare-reminders.ics", "text/calendar;charset=utf-8");
    toast("Calendar file downloaded. Open it to add recurring reminders to your calendar app.", "success");
  };

  const askNotifications = async () => {
    if (!("Notification" in window)) return;
    try {
      const perm = await Notification.requestPermission();
      setNotifStatus(perm);
      if (perm === "granted") {
        new Notification("Cheeky reminders are on", {
          body: "While this tab is open, we'll nudge you when a routine step is due. No account, no server push.",
          icon: "/icons/icon-192.png",
        });
        toast("Reminders on while Cheeky is open in a tab.", "success");
      } else if (perm === "denied") {
        toast("Notifications are blocked in your browser settings. The .ics calendar file still works.", "default");
      }
    } catch {
      toast("Couldn't enable notifications. The .ics calendar file still works.", "warn");
    }
  };

  if (!ready) {
    return (
      <div className="pb-6" aria-busy="true">
        <div className="page-head space-y-3">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-11 w-72" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <Skeleton className="h-[220px] w-full !rounded-[28px]" />
            <Skeleton className="h-[280px] w-full !rounded-[28px]" />
          </div>
          <div className="space-y-4 lg:col-span-4">
            <Skeleton className="h-[200px] w-full !rounded-[28px]" />
            <Skeleton className="h-[240px] w-full !rounded-[28px]" />
          </div>
        </div>
      </div>
    );
  }

  const hasSteps = steps.length > 0;

  return (
    <div className="pb-6">
      <RoutineStepSheet
        open={sheetOpen}
        onClose={() => {
          setSheetOpen(false);
          setEditing(null);
        }}
        step={editing}
        defaultPeriod={defaultPeriod}
        defaultCategory={defaultCategory}
      />

      {/* Template picker sheet */}
      <Sheet
        open={templatesOpen}
        onClose={() => {
          setTemplatesOpen(false);
          setConfirmTemplate(null);
        }}
        title="Start from a template"
        subtitle="Sensible, derm-adjacent starter routines. Add one in a tap, then make it yours — nothing here is a prescription."
        maxWidth={620}
      >
        <div className="space-y-2.5">
          {ROUTINE_TEMPLATES.map((t) => {
            const confirming = confirmTemplate === t.id;
            return (
              <div
                key={t.id}
                className="glass-flat rounded-3xl p-4"
                style={confirming ? { borderColor: "color-mix(in srgb, var(--accent) 50%, transparent)" } : undefined}
              >
                <div className="flex items-start gap-3">
                  <span className="grid h-11 w-11 flex-none place-items-center rounded-2xl" style={{ background: "var(--chip)", color: "var(--ink-soft)" }}>
                    <TemplateGlyph id={t.id} size={20} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-[1.05rem] font-semibold leading-tight">{t.name}</h3>
                    <p className="muted mt-0.5 text-[0.84rem] leading-snug">{t.tagline}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {t.steps.map((s, i) => (
                        <span key={i} className="chip !py-0.5 !text-[0.72rem]">
                          {s.period} · {s.name}
                        </span>
                      ))}
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        className={`btn btn-sm ${confirming ? "btn-danger !bg-[color-mix(in_srgb,var(--danger)_14%,transparent)]" : "btn-primary"}`}
                        onClick={() => onTemplate(t.id)}
                      >
                        {confirming ? "Tap again — add to my routine" : hasSteps ? "Add these steps" : "Use this template"}
                      </button>
                      {confirming && (
                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirmTemplate(null)}>
                          Cancel
                        </button>
                      )}
                      {hasSteps && !confirming && <span className="faint text-[0.72rem]">Adds to your existing {steps.length} step{steps.length === 1 ? "" : "s"}.</span>}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Sheet>

      <div className="page-head">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="kicker">Routine</p>
            <h1 className="page-title mt-1.5">
              A routine that fits your <span className="gradient-text">actual life.</span>
            </h1>
            <p className="page-sub">
              Morning and evening steps, gentle scheduling, one-tap tracking and clash checks that read the ingredients you&apos;ve saved. Consistency over perfection — always.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn" onClick={() => setTemplatesOpen(true)}>
              <Wand2 size={16} /> Templates
            </button>
            <button type="button" className="btn btn-primary" onClick={() => openAdd("AM")}>
              <Plus size={17} /> Add a step
            </button>
          </div>
        </div>
      </div>

      {!hasSteps ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <section data-reveal className="glass card-pad relative overflow-hidden lg:col-span-8">
            <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full opacity-60" style={{ background: "radial-gradient(circle, color-mix(in srgb, var(--accent) 16%, transparent), transparent 70%)" }} />
            <EmptyState
              icon={<ListChecks size={27} />}
              title="Routine’s a blank canvas"
              body="Two steps and a dream is a real routine. Pick a starter template, or add your own morning and evening steps one by one. You can link steps to products on your shelf for smarter clash checks."
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  <button type="button" className="btn btn-primary" onClick={() => setTemplatesOpen(true)}>
                    <Wand2 size={17} /> Pick a template
                  </button>
                  <button type="button" className="btn" onClick={() => openAdd("AM")}>
                    <Plus size={17} /> Add my own step
                  </button>
                </div>
              }
            />
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {ROUTINE_TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onTemplate(t.id)}
                  className="glass-flat flex items-center gap-3 p-3.5 text-left transition-transform hover:-translate-y-0.5"
                >
                  <span className="grid h-10 w-10 flex-none place-items-center rounded-2xl" style={{ background: "var(--chip)", color: "var(--ink-soft)" }}>
                    <TemplateGlyph id={t.id} size={18} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="font-display block text-[0.98rem] font-semibold leading-tight">{t.name}</span>
                    <span className="muted block text-[0.78rem] leading-snug">{t.tagline}</span>
                  </span>
                  <ChevronRight size={16} className="flex-none" style={{ color: "var(--faint)" }} />
                </button>
              ))}
            </div>
          </section>

          <aside className="space-y-4 lg:col-span-4">
            <section data-reveal className="glass-tint p-5">
              <p className="kicker">The whole philosophy</p>
              <h2 className="font-display mt-1.5 text-[1.3rem] font-semibold leading-tight">Boring beats 10-step. Every time.</h2>
              <ul className="mt-3 space-y-2.5 text-[0.84rem] leading-relaxed">
                {[
                  "Cleanse, moisturise, SPF in the morning. That's already a routine.",
                  "Introduce one new active at a time, and give it 4–6 weeks.",
                  "Start actives 2–3 nights a week. More is not faster.",
                  "If it stings, burns or itches, stop. Skin barrier first, heroics later.",
                ].map((t) => (
                  <li key={t} className="flex gap-2.5">
                    <span className="mt-[7px] h-1.5 w-1.5 flex-none rounded-full" style={{ background: "var(--accent)" }} />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </section>
            <div className="glass-flat flex items-start gap-2.5 px-4 py-3 text-[0.78rem] leading-relaxed" style={{ color: "var(--muted)" }}>
              <Info size={15} className="mt-0.5 flex-none" style={{ color: "var(--violet)" }} />
              <span>Clash checks are general educational guidance based on common dermatology heuristics — not personal medical advice. When in doubt, ask a pharmacist or dermatologist.</span>
            </div>
          </aside>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* ── Main column ─────────────────────────────────────────────── */}
          <div className="space-y-4 lg:col-span-8">
            {/* Today's checklist */}
            <section data-reveal className="glass card-pad relative overflow-hidden">
              <Confetti fire={fire} />
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="kicker">Today · {dayName(today)}</p>
                  <h2 className="font-display mt-1 text-[1.5rem] font-semibold tracking-tight">
                    {total === 0
                      ? "Rest day. Nothing scheduled."
                      : allDone
                        ? "All ticked. Smug mode: unlocked."
                        : done === 0
                          ? "Today's checklist"
                          : `${done} of ${total} ticked`}
                  </h2>
                  <p className="muted mt-1 text-[0.84rem]">
                    {total === 0
                      ? "Your routine has steps scheduled on other days. Your skin is off the clock today."
                      : "Tap a circle when it's done. No guilt-tripping, no red streaks — tomorrow's a fresh grid."}
                  </p>
                </div>
                {total > 0 && (
                  <div className="flex items-center gap-2">
                    <span className="chip">
                      <span className="tnum font-bold">{done}/{total}</span> done
                    </span>
                  </div>
                )}
              </div>

              {total > 0 && (
                <div className="mt-3 meter">
                  <span
                    style={{
                      width: `${Math.round((done / total) * 100)}%`,
                      background: allDone ? "var(--mint-deep)" : "var(--accent)",
                    }}
                  />
                </div>
              )}

              {total === 0 ? (
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <button type="button" className="btn btn-sm" onClick={() => openAdd("AM", "cleanse")}>
                    <Plus size={15} /> Add a step for every day
                  </button>
                  <span className="faint text-[0.78rem]">Or just enjoy the night off.</span>
                </div>
              ) : (
                <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                  {(["AM", "PM"] as Period[]).map((period) => {
                    const list = period === "AM" ? todayAm : todayPm;
                    const ids = period === "AM" ? amIds : pmIds;
                    const periodDone = period === "AM" ? amDone : pmDone;
                    if (list.length === 0) {
                      return (
                        <div key={period} className="rounded-2xl px-4 py-3" style={{ background: "var(--chip)", border: "1px dashed var(--chip-border)" }}>
                          <p className="text-[0.8rem] font-bold uppercase tracking-[0.1em]">{period === "AM" ? "Morning" : "Evening"}</p>
                          <p className="muted mt-1 text-[0.84rem]">Nothing scheduled today.</p>
                        </div>
                      );
                    }
                    return (
                      <div key={period} className="glass-flat p-3">
                        <div className="mb-2 flex items-center justify-between px-1">
                          <span className="flex items-center gap-1.5 text-[0.78rem] font-bold uppercase tracking-[0.1em]">
                            {period === "AM" ? <Sun size={14} /> : <Moon size={14} />}
                            {period === "AM" ? "Morning" : "Evening"}
                          </span>
                          <span className="muted tnum text-[0.78rem] font-semibold">
                            {periodDone}/{ids.length}
                          </span>
                        </div>
                        <div className="space-y-1">
                          {list.map((s) => {
                            const isDone = !!(log && typeof log[period === "AM" ? "am" : "pm"][s.id] === "number");
                            return (
                              <div
                                key={s.id}
                                className="flex items-center gap-2.5 rounded-2xl px-1.5 py-1.5 transition-colors"
                                style={{ background: isDone ? "color-mix(in srgb, var(--mint) 8%, transparent)" : "transparent" }}
                              >
                                <button
                                  type="button"
                                  className={`check-btn ${isDone ? "check-bounce" : ""}`}
                                  data-done={isDone}
                                  aria-label={`${isDone ? "Untick" : "Tick"} ${s.name}`}
                                  aria-pressed={isDone}
                                  onClick={() => onToggle(period, s.id)}
                                >
                                  <Check size={17} strokeWidth={3.2} />
                                </button>
                                <div className="min-w-0 flex-1">
                                  <div className="truncate text-[0.9rem] font-semibold" style={{ textDecoration: isDone ? "line-through" : "none", opacity: isDone ? 0.6 : 1 }}>
                                    <span className="mr-1.5 inline-flex align-text-bottom" aria-hidden><StepGlyph category={s.category} size={15} style={{ color: "var(--muted)" }} /></span>
                                    {s.name}
                                  </div>
                                  {s.notes && <div className="muted truncate text-[0.72rem]">{s.notes}</div>}
                                </div>
                                <button
                                  type="button"
                                  className="btn btn-icon btn-ghost btn-sm"
                                  aria-label={`Edit ${s.name}`}
                                  onClick={() => openEdit(s)}
                                >
                                  <ChevronRight size={16} />
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Clash checks */}
            <section data-reveal className="glass card-pad">
              <SectionTitle
                title="Routine checks & smart tips"
                sub="Read from the ingredients in products linked to your steps. Unlinked steps are guessed from their names — link a shelf product for a sharper read. These are precautions, not hard rules: frequency, concentration and your own tolerance matter."
              />
              <label className="btn btn-sm mb-3 cursor-pointer select-none" title="Adds extra context to the precautions below">
                <input type="checkbox" className="sr-only" checked={irritated} onChange={(e) => toggleIrritated(e.target.checked)} />
                <span className="switch" data-on={irritated} aria-hidden><span /></span>
                My skin feels irritated today
              </label>
              {warnings.length > 0 && (
                <div className="mb-3 flex items-start gap-2.5 rounded-2xl px-3.5 py-3" style={{ background: "color-mix(in srgb, var(--danger) 10%, transparent)", border: "1px solid color-mix(in srgb, var(--danger) 28%, transparent)" }}>
                  <ShieldAlert size={17} className="mt-0.5 flex-none" style={{ color: "var(--danger)" }} />
                  <p className="text-[0.84rem] leading-snug" style={{ color: "var(--ink-soft)" }}>
                    <strong>{warnings.length} precaution{warnings.length === 1 ? "" : "s"} worth considering</strong> in your current setup. Not a verdict and nothing catastrophic — just easier for some skin if you space them out{warnings.length > 0 ? " or watch how yours feels" : ""}.{irritated ? " Since your skin feels irritated today, go gentler than usual." : ""}
                  </p>
                </div>
              )}
              <div className="space-y-2">
                {notes.map((n) => (
                  <div
                    key={n.title}
                    className="rounded-2xl p-3.5"
                    style={{
                      background:
                        n.level === "warn"
                          ? "color-mix(in srgb, var(--danger) 8%, transparent)"
                          : n.level === "good"
                            ? "color-mix(in srgb, var(--mint) 10%, transparent)"
                            : "var(--chip)",
                      border: `1px solid ${n.level === "warn" ? "color-mix(in srgb, var(--danger) 24%, transparent)" : n.level === "good" ? "color-mix(in srgb, var(--mint) 26%, transparent)" : "var(--chip-border)"}`,
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2 w-2 flex-none rounded-full"
                        style={{ background: n.level === "warn" ? "var(--danger)" : n.level === "good" ? "var(--mint-deep)" : "var(--violet)" }}
                      />
                      <h3 className="text-[0.9rem] font-bold leading-snug">{n.title}</h3>
                    </div>
                    <p className="muted mt-1 pl-4 text-[0.84rem] leading-relaxed">{n.detail}</p>
                    {n.context && n.context.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1 pl-4">
                        {n.context.map((line) => (
                          <span key={line} className="chip !py-0.5 !text-[0.72rem]">{line}</span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* AM + PM builders */}
            {(["AM", "PM"] as Period[]).map((period) => {
              const list = period === "AM" ? amSteps : pmSteps;
              return (
                <section key={period} className="glass card-pad">
                  <SectionTitle
                    title={
                      <span className="inline-flex items-center gap-2">
                        {period === "AM" ? <Sun size={19} style={{ color: "var(--lemon)" }} /> : <Moon size={19} style={{ color: "var(--violet)" }} />}
                        {period === "AM" ? "Morning routine" : "Evening routine"}
                        <span className="muted text-base font-normal">({list.length})</span>
                      </span>
                    }
                    sub={
                      period === "AM"
                        ? "Ordered thinnest → thickest, ending with SPF if you have it. Typical order: cleanse → treat → moisturise → SPF."
                        : "Typical order: cleanse → treat/active → eye → moisturise → oil. Actives usually live here."
                    }
                    action={
                      <button type="button" className="btn btn-sm" onClick={() => openAdd(period)}>
                        <Plus size={15} /> Add
                      </button>
                    }
                  />
                  {list.length === 0 ? (
                    <div className="rounded-2xl px-4 py-6 text-center" style={{ background: "var(--chip)", border: "1px dashed var(--chip-border)" }}>
                      <p className="text-[0.84rem] font-semibold">No {period === "AM" ? "morning" : "evening"} steps yet.</p>
                      <p className="muted mt-1 text-[0.8rem]">Even one step counts. Add your first whenever you&apos;re ready.</p>
                      <button type="button" className="btn btn-sm mt-3" onClick={() => openAdd(period)}>
                        <Plus size={15} /> Add a {period === "AM" ? "morning" : "evening"} step
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {list.map((s, idx) => {
                        const linked = s.productId ? products.find((p) => p.id === s.productId) : undefined;
                        return (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => openEdit(s)}
                            className="glass-flat flex w-full items-center gap-3 p-3 text-left transition-transform hover:-translate-y-0.5 active:scale-[0.995]"
                          >
                            <span className="tnum faint w-5 flex-none text-center text-[0.78rem] font-bold">{idx + 1}</span>
                            <span className="grid h-10 w-10 flex-none place-items-center rounded-2xl" style={{ background: "var(--chip)" }}>
                              <StepGlyph category={s.category} size={18} style={{ color: "var(--ink-soft)" }} />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="flex flex-wrap items-center gap-1.5">
                                <span className="text-[0.9rem] font-bold leading-tight">{s.name}</span>
                                <span className="chip !py-0.5 !text-[0.72rem]">{STEP_META[s.category].label}</span>
                              </span>
                              <span className="muted mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[0.78rem]">
                                <span className="inline-flex items-center gap-1">
                                  <RefreshCw size={11} /> {scheduleLabel(s.days)}
                                </span>
                                {s.time && (
                                  <span className="inline-flex items-center gap-1">
                                    <Clock size={11} /> {formatClock(s.time)}
                                  </span>
                                )}
                                {linked && <span className="truncate">· {linked.brand} {linked.name}</span>}
                              </span>
                              {s.notes && <span className="faint mt-1 block line-clamp-2 text-[0.78rem] leading-snug">{s.notes}</span>}
                            </span>
                            <ChevronRight size={17} className="flex-none" style={{ color: "var(--faint)" }} />
                          </button>
                        );
                      })}
                    </div>
                  )}
                  {period === "AM" && list.length > 0 && !list.some((s) => s.category === "spf") && (
                    <div className="mt-3">
                      <Notice tone="tip">
                        <strong>No SPF step yet.</strong> It&apos;s the highest-return step in skincare — even on cloudy days and even indoors near windows.{" "}
                        <button
                          type="button"
                          className="font-bold underline decoration-dotted underline-offset-2"
                          onClick={() => openAdd("AM", "spf")}
                        >
                          Add SPF
                        </button>
                      </Notice>
                    </div>
                  )}
                </section>
              );
            })}
          </div>

          {/* ── Sidebar ─────────────────────────────────────────────────── */}
          <aside className="space-y-4 lg:col-span-4">
            {/* Stats */}
            <section data-reveal className="glass card-pad">
              <p className="kicker">Consistency</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Stat label="Current streak" value={`${streak} day${streak === 1 ? "" : "s"}`} sub={streak === 0 ? "Tick a step to start" : streak >= 7 ? "Genuinely impressive" : "Gentle momentum"} icon={<Sparkles size={13} />} accent="var(--accent)" />
                <Stat label="Routine steps" value={steps.length} sub={`${amSteps.length} AM · ${pmSteps.length} PM`} icon={<ListChecks size={13} />} accent="var(--violet)" />
              </div>
              <p className="faint mt-3 text-[0.78rem] leading-relaxed">
                A day counts toward your streak when you tick at least one scheduled step. Rest days never break it, and today only adds — never subtracts.
              </p>
            </section>

            {/* Reminders */}
            <section data-reveal className="glass-tint p-5">
              <div className="flex items-center gap-2.5">
                <span className="grid h-10 w-10 flex-none place-items-center rounded-2xl" style={{ background: "var(--chip)" }}>
                  <BellRing size={19} style={{ color: "var(--accent)" }} />
                </span>
                <div>
                  <p className="kicker">Reminders</p>
                  <h2 className="font-display text-[1.2rem] font-semibold leading-tight">A nudge, never a nag</h2>
                </div>
              </div>
              <p className="muted mt-3 text-[0.84rem] leading-relaxed">
                Cheeky has no server trying to ping your phone at 2am (or selling you a &ldquo;streak rescue&rdquo;). Instead, grab a recurring calendar reminder — it works with any calendar app, forever, even if Cheeky vanished tomorrow.
              </p>
              <button type="button" className="btn btn-primary mt-3 w-full" onClick={downloadIcs}>
                <CalendarPlus size={17} /> Download calendar reminders (.ics)
              </button>
              <p className="faint mt-2 text-[0.72rem] leading-relaxed">
                Creates one recurring event for your AM routine and one for PM, on the days you have steps scheduled. Times come from your step reminder times (default 08:00 / 21:00). Open the file to import.
              </p>

              <div className="my-3.5" style={{ borderTop: "1px solid var(--line)" }} />

              {notifStatus === "unsupported" ? (
                <p className="faint text-[0.78rem]">This browser doesn&apos;t support notifications — the calendar file above is your best bet.</p>
              ) : notifStatus === "granted" ? (
                <div className="flex items-start gap-2.5 text-[0.84rem]">
                  <span className="mt-0.5 grid h-5 w-5 flex-none place-items-center rounded-full" style={{ background: "color-mix(in srgb, var(--mint) 26%, transparent)", color: "var(--mint-deep)" }}>
                    <Check size={12} strokeWidth={3.2} />
                  </span>
                  <span>
                    <strong>In-tab reminders are on.</strong>{" "}
                    <span className="muted">While a Cheeky tab is open, we&apos;ll gently notify you if a scheduled step&apos;s time has passed and it&apos;s still unticked. Nothing runs in the background.</span>
                  </span>
                </div>
              ) : notifStatus === "denied" ? (
                <p className="muted text-[0.84rem] leading-relaxed">
                  Browser notifications are blocked for this site. The .ics calendar file works without any permission — and you can re-allow notifications in your browser&apos;s site settings.
                </p>
              ) : (
                <>
                  <button type="button" className="btn w-full" onClick={askNotifications}>
                    <Bell size={16} /> Enable in-tab reminders
                  </button>
                  <p className="faint mt-2 text-[0.72rem] leading-relaxed">
                    Only while a Cheeky tab is open. No account, no push server, no tracking. We&apos;ll ask your browser for permission first.
                  </p>
                </>
              )}
            </section>

            {/* Product shelf link */}
            <section data-reveal className="glass card-pad">
              <p className="kicker">Smarter clash checks</p>
              <p className="muted mt-1.5 text-[0.84rem] leading-relaxed">
                Steps linked to products on your shelf get real ingredient-level clash checks (like retinoid + acid warnings). Unlinked steps are inferred from their names.
              </p>
              <Link href="/products" className="btn btn-ghost btn-sm mt-3">
                Manage shelf <ChevronRight size={14} />
              </Link>
            </section>

            <div className="glass-flat flex items-start gap-2.5 px-4 py-3 text-[0.78rem] leading-relaxed" style={{ color: "var(--muted)" }}>
              <Info size={15} className="mt-0.5 flex-none" style={{ color: "var(--violet)" }} />
              <span>
                Patch test new products and introduce one active at a time. Skip retinoids and high-strength acids if you&apos;re pregnant or breastfeeding unless a clinician says otherwise.
              </span>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
