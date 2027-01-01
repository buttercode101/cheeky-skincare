"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Annoyed,
  ArrowRight,
  BedDouble,
  Camera,
  Check,
  ChevronRight,
  Droplets,
  Flame,
  FlaskConical,
  Frown,
  ImagePlus,
  Leaf,
  ListChecks,
  Meh,
  Moon,
  ScanFace,
  ShieldCheck,
  Smile,
  Sparkles,
  Sun,
  UserRound,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import ProfileSheet from "@/components/ProfileSheet";
import { StepGlyph } from "@/components/StepGlyph";
import { SkinOrb } from "@/components/SkinOrb";
import {
  Confetti,
  EmptyState,
  PeelSticker,
  ScoreRing,
  SectionTitle,
  Skeleton,
  Stat,
  concernText,
} from "@/components/ui";
import { CONCERNS, MOODS, type ConcernKey } from "@/lib/types";
import { dayName, formatMedium, greeting, relativeDay, todayKey, shiftKey } from "@/lib/format";
import { adherenceWindow, computeStreak, orderedSteps, stepsForDate } from "@/lib/routine";
import { analyzeProduct } from "@/lib/ingredients";

const MOOD_ICONS = { 1: Frown, 2: Annoyed, 3: Meh, 4: Smile, 5: Sparkles } as const;

export default function TodayPage() {
  const app = useApp();
  const {
    ready,
    loadError,
    profile,
    photos,
    products,
    steps,
    logs,
    feelings,
    toggleStep,
    setFeeling,
    toast,
  } = app;
  const [profileOpen, setProfileOpen] = useState(false);
  const [firstRun, setFirstRun] = useState(false);
  const [fire, setFire] = useState(0);
  const [noteDraft, setNoteDraft] = useState("");
  const today = todayKey();

  useEffect(() => {
    if (!ready) return;
    setNoteDraft(feelings[today]?.note || "");
    // Only re-sync when the stored note changes, not on every keystroke.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, feelings[today]?.updatedAt]);

  const sortedPhotos = useMemo(() => [...photos].sort((a, b) => b.createdAt - a.createdAt), [photos]);
  const latest = sortedPhotos[0];
  const previous = sortedPhotos[1];

  const scheduled = useMemo(() => {
    const am = stepsForDate(steps, today, "AM");
    const pm = stepsForDate(steps, today, "PM");
    return { am, pm };
  }, [steps, today]);
  const todayLog = logs[today];
  const amIds = scheduled.am.map((s) => s.id);
  const pmIds = scheduled.pm.map((s) => s.id);
  const amDone = amIds.filter((id) => todayLog && typeof todayLog.am[id] === "number").length;
  const pmDone = pmIds.filter((id) => todayLog && typeof todayLog.pm[id] === "number").length;
  const totalSteps = scheduled.am.length + scheduled.pm.length;
  const totalDone = amDone + pmDone;
  const allDone = totalSteps > 0 && totalDone === totalSteps;
  const hasRoutine = steps.length > 0;

  const streak = useMemo(() => computeStreak(logs, steps, today), [logs, steps, today]);
  const week = useMemo(() => adherenceWindow(7, logs, steps, photos, today), [logs, steps, photos, today]);
  const month = useMemo(() => adherenceWindow(30, logs, steps, photos, today), [logs, steps, photos, today]);
  const monthActive = month.filter((d) => !d.rest);
  const monthDone = monthActive.reduce((s, d) => s + d.done, 0);
  const monthSched = monthActive.reduce((s, d) => s + d.scheduled, 0);
  const consistency = monthSched ? Math.round((monthDone / monthSched) * 100) : 0;

  const feelingToday = feelings[today];
  const recentPhotoDays = useMemo(() => new Set(photos.map((p) => p.dateKey)), [photos]);

  const shelfSpotlight = useMemo(() => {
    if (products.length === 0) return null;
    return [...products].sort((a, b) => b.updatedAt - a.updatedAt)[0];
  }, [products]);
  const spotlightAnalysis = useMemo(() => {
    if (!shelfSpotlight) return null;
    return analyzeProduct(shelfSpotlight.ingredientsText, { skinType: profile.skinType, concerns: profile.concerns });
  }, [shelfSpotlight, profile]);

  const onToggle = async (period: "AM" | "PM", stepId: string) => {
    const map = period === "AM" ? todayLog?.am : todayLog?.pm;
    const wasDone = !!(map && typeof map[stepId] === "number");
    await toggleStep(today, period, stepId);
    if (!wasDone) {
      const newDone = totalDone + 1;
      if (totalSteps > 0 && newDone === totalSteps) {
        setFire((x) => x + 1);
        toast("Full house. Every step ticked. Your skin is taking notes.", "success");
      }
    }
  };

  const onMood = async (mood: 1 | 2 | 3 | 4 | 5) => {
    await setFeeling(mood, noteDraft.trim() || undefined, today);
    toast("Today's vibe logged.", "success");
  };

  const saveNote = async () => {
    if (!feelingToday) {
      toast("Pick a mood first — then add a note.", "default");
      return;
    }
    await setFeeling(feelingToday.mood, noteDraft.trim() || undefined, today);
    toast("Note saved.", "success");
  };

  if (!ready) return <TodaySkeleton />;

  if (loadError) {
    return (
      <div className="glass card-pad mt-6">
        <h1 className="font-display text-2xl font-semibold">Storage is playing hard to get</h1>
        <p className="muted mt-2 text-sm leading-relaxed">{loadError}</p>
        <p className="muted mt-2 text-sm leading-relaxed">
          Turn off private browsing or allow site data for this page, then reload. Nothing has been sent anywhere.
        </p>
      </div>
    );
  }

  const hasAnything = photos.length > 0 || hasRoutine || products.length > 0 || !!profile.updatedAt;
  const now = new Date();
  const greet = greeting(now);
  const displayName = profile.name?.trim();
  const latestDelta = latest && previous ? latest.overall - previous.overall : null;

  return (
    <div className="pb-4">
      <ProfileSheet open={profileOpen} onClose={() => setProfileOpen(false)} firstRun={firstRun} />

      {/* Greeting */}
      <section className="page-head">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="kicker">
              {dayName(today)} · {formatMedium(today)}
            </p>
            <h1 className="page-title mt-1.5">
              {greet}
              {displayName ? (
                <>
                  , <span className="gradient-text">{displayName}</span>
                </>
              ) : (
                "."
              )}
            </h1>
            <p className="page-sub">
              {hasRoutine
                ? allDone
                  ? "Routine done, crown on. Anything else is a bonus."
                  : totalDone > 0
                    ? `${totalDone} of ${totalSteps} steps ticked. No pressure — momentum loves small wins.`
                    : "Your skin doesn't need perfect. It needs a little consistency and someone to tell it bedtime."
                : "Skincare, clearly free. No account, no paywall, no ‘premium glow’ held hostage."}
            </p>
          </div>
          {profile.updatedAt > 0 ? (
            <button type="button" className="btn btn-sm" onClick={() => setProfileOpen(true)}>
              <UserRound size={15} />
              {displayName || "Your profile"}
              <ChevronRight size={14} style={{ color: "var(--muted)" }} />
            </button>
          ) : null}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* ── Main column ─────────────────────────────────────────────── */}
        <div className="space-y-4 lg:col-span-8">
          {/* First-run onboarding */}
          {!hasAnything && (
            <section className="glass card-pad rise rise-1 relative overflow-hidden">
              <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full opacity-60" style={{ background: "radial-gradient(circle, color-mix(in srgb, var(--accent) 16%, transparent), transparent 70%)" }} />
              <div className="grid grid-cols-1 gap-1 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-5">
                <div className="hero-copy">
                  <span className="chip chip-accent">
                    <Sparkles size={13} /> Start here
                  </span>
                  <h2 className="font-display mt-3 text-[1.7rem] font-semibold leading-tight sm:text-[2rem]">
                    Your skin story, minus the <span className="gradient-text">subscription plot twist.</span>
                  </h2>
                  <p className="muted mt-2 max-w-xl text-[0.93rem] leading-relaxed">
                    Everything you need is free forever and works without an account. Your photos, products and routine stay in this browser — not on someone&apos;s ad server.
                  </p>
                </div>
                <div className="hero-orb">
                  <SkinOrb size={188} />
                </div>
              </div>
              <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <Link href="/scan" data-tilt="3" className="glass-tint tilt group flex flex-col gap-2 p-4" style={{ textDecoration: "none", color: "inherit" }}>
                  <span className="grid h-10 w-10 place-items-center rounded-2xl" style={{ background: "var(--chip)" }}>
                    <ScanFace size={20} style={{ color: "var(--accent)" }} />
                  </span>
                  <span className="font-display text-[1.05rem] font-semibold">
                    1. Take a check-in
                  </span>
                  <span className="muted text-[0.8rem] leading-snug">A quick photo and an on-device visual read. 20 seconds, tops.</span>
                </Link>
                <Link href="/routine" data-tilt="3" className="glass-flat tilt group flex flex-col gap-2 p-4" style={{ textDecoration: "none", color: "inherit" }}>
                  <span className="grid h-10 w-10 place-items-center rounded-2xl" style={{ background: "var(--chip)" }}>
                    <ListChecks size={20} style={{ color: "var(--violet)" }} />
                  </span>
                  <span className="font-display text-[1.05rem] font-semibold">2. Build a routine</span>
                  <span className="muted text-[0.8rem] leading-snug">Start from a template or roll your own. Clash checks included.</span>
                </Link>
                <Link href="/products/scan" data-tilt="3" className="glass-flat tilt group flex flex-col gap-2 p-4" style={{ textDecoration: "none", color: "inherit" }}>
                  <span className="grid h-10 w-10 place-items-center rounded-2xl" style={{ background: "var(--chip)" }}>
                    <FlaskConical size={20} style={{ color: "var(--mint-deep)" }} />
                  </span>
                  <span className="font-display text-[1.05rem] font-semibold">3. Scan a product</span>
                  <span className="muted text-[0.8rem] leading-snug">Barcode, label photo or paste the INCI. Get the honest read.</span>
                </Link>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    setFirstRun(true);
                    setProfileOpen(true);
                  }}
                >
                  <UserRound size={15} /> Personalise my skin profile (optional)
                </button>
                <span className="faint text-[0.75rem]">No card. No email. No “free trial” jump scare.</span>
              </div>
            </section>
          )}

          {/* Latest check-in */}
          <section className="rise rise-1">
            {latest ? (
              <div className="glass card-pad tilt relative overflow-hidden" data-tilt="2">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="photo-tile !h-[84px] !w-[84px] !rounded-3xl !aspect-auto">
                      <img src={latest.thumb} alt={`Skin check-in from ${formatMedium(latest.dateKey)}`} />
                    </div>
                    <div>
                      <p className="kicker">Latest check-in · {relativeDay(latest.dateKey, today)}</p>
                      <h2 className="font-display mt-1 text-[1.5rem] font-semibold leading-tight">
                        {latest.overall >= 78 ? "Skin is skinning." : latest.overall >= 62 ? "Pretty solid day." : latest.overall >= 46 ? "A work in progress." : "A data point, not a verdict."}
                      </h2>
                      <p className="muted mt-1 text-[0.84rem] capitalize">
                        {CONCERNS.slice(0, 3).map((c) => `${c.label.toLowerCase()}: ${concernText(c.key, latest.scores[c.key])}`).join(" · ")}
                      </p>
                    </div>
                  </div>
                  {latestDelta !== null && (
                    <span className="chip" title="Change in overall score since your previous check-in">
                      {latestDelta > 0 ? "▲" : latestDelta < 0 ? "▼" : "•"} {latestDelta > 0 ? "+" : ""}
                      {latestDelta} vs last time
                    </span>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-4 sm:flex-nowrap">
                  <ScoreRing value={latest.overall} size={104} label="overall" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap gap-1.5">
                      {CONCERNS.map((c) => {
                        const v = latest.scores[c.key];
                        return (
                          <span key={c.key} className="chip" title={c.hint}>
                            <span className="h-2 w-2 rounded-full" style={{ background: c.color }} />
                            {c.label} <strong className="tnum">{v}</strong>
                          </span>
                        );
                      })}
                    </div>
                    <p className="muted mt-3 text-[0.84rem] leading-relaxed">{latest.analysis.notes[0]}</p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Link href="/progress" className="btn btn-sm">
                    See progress <ArrowRight size={14} />
                  </Link>
                  <Link href="/scan" className="btn btn-ghost btn-sm">
                    <Camera size={15} /> New check-in
                  </Link>
                  <span className="faint ml-auto hidden items-center gap-1 text-[0.72rem] sm:inline-flex">
                    <ShieldCheck size={13} /> Visual estimate, not a diagnosis
                  </span>
                </div>
              </div>
            ) : (
              <div className="glass card-pad relative overflow-hidden">
                <div className="pointer-events-none absolute -right-14 -top-14 h-52 w-52 rounded-full opacity-50" style={{ background: "radial-gradient(circle, color-mix(in srgb, var(--accent) 16%, transparent), transparent 70%)" }} />
                <div className="flex flex-wrap items-center justify-between gap-5">
                  <div className="min-w-0 max-w-lg">
                    <span className="chip chip-accent">
                      <ImagePlus size={13} /> Skin check-in
                    </span>
                    <h2 className="font-display mt-3 text-[1.65rem] font-semibold leading-tight">Your first check-in takes 20 seconds.</h2>
                    <p className="muted mt-2 text-[0.9rem] leading-relaxed">
                      Snap or upload a photo in decent light. We read glow, calm, evenness, texture, pores and spots right here on your device — then keep it as a before photo you can compare against later.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Link href="/scan" className="btn btn-primary">
                        <ScanFace size={18} /> Take my first check-in
                      </Link>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => {
                          setFirstRun(true);
                          setProfileOpen(true);
                        }}
                      >
                        Tune my profile first
                      </button>
                    </div>
                  </div>
                  <div className="relative hidden flex-none sm:block">
                    <SkinOrb size={178} />
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Today's routine */}
          <section className="glass card-pad relative overflow-hidden rise rise-2">
            <Confetti fire={fire} />
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-[1.35rem] font-semibold tracking-tight">Today&apos;s routine</h2>
                <p className="muted mt-0.5 text-[0.82rem]">
                  {hasRoutine
                    ? scheduled.am.length + scheduled.pm.length === 0
                      ? "Rest day — nothing scheduled. Enjoy it."
                      : "Tap the circles as you go. No streak-shaming here."
                    : "Two steps and a dream is a routine too."}
                </p>
              </div>
              {totalSteps > 0 && (
                <span className="chip" aria-label={`${totalDone} of ${totalSteps} steps done`}>
                  <span className="tnum font-bold">
                    {totalDone}/{totalSteps}
                  </span>{" "}
                  done
                </span>
              )}
            </div>
            {hasRoutine && totalSteps > 0 && (
              <div className="meter mb-3.5" style={{ height: 6 }} aria-hidden="true">
                <span
                  style={{
                    width: `${Math.round((totalDone / totalSteps) * 100)}%`,
                    background: allDone
                      ? "var(--mint-deep)"
                      : "linear-gradient(90deg, color-mix(in srgb, var(--accent) 60%, transparent), var(--accent))",
                  }}
                />
              </div>
            )}

            {!hasRoutine ? (
              <EmptyState
                icon={<ListChecks size={26} />}
                title="No routine yet?"
                body="Start with a template (bare minimum, glow getter, breakout busters…) or add your own steps. We'll flag clash-y actives like a nosy but caring friend."
                action={
                  <Link href="/routine" className="btn btn-primary">
                    <ListChecks size={17} /> Build my routine
                  </Link>
                }
              />
            ) : totalSteps === 0 ? (
              <div className="glass-flat px-4 py-5 text-center">
                <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl" style={{ background: "var(--chip)", color: "var(--muted)" }}><BedDouble size={22} strokeWidth={1.8} aria-hidden="true" /></span>
                <p className="font-display mt-2 text-lg font-semibold">Rest day, officially</p>
                <p className="muted mt-1 text-[0.84rem]">Nothing is scheduled for {dayName(today)}. Your barrier is chilling.</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {(["AM", "PM"] as const).map((period) => {
                    const list = scheduled[period === "AM" ? "am" : "pm"];
                    const ids = period === "AM" ? amIds : pmIds;
                    const done = period === "AM" ? amDone : pmDone;
                    if (list.length === 0) return null;
                    return (
                      <div key={period} className="glass-flat p-3">
                        <div className="mb-2 flex items-center justify-between px-1">
                          <span className="flex items-center gap-1.5 text-[0.8rem] font-bold uppercase tracking-[0.1em]">
                            <span aria-hidden>{period === "AM" ? <Sun size={14} /> : <Moon size={14} />}</span> {period === "AM" ? "Morning" : "Evening"}
                          </span>
                          <span className="muted tnum text-[0.74rem] font-semibold">
                            {done}/{ids.length}
                          </span>
                        </div>
                        <div className="space-y-1">
                          {list.map((s) => {
                            const isDone = !!(todayLog && typeof todayLog[period === "AM" ? "am" : "pm"][s.id] === "number");
                            return (
                              <div key={s.id} className="flex items-center gap-2.5 rounded-2xl px-1.5 py-1.5 transition-colors" style={{ background: isDone ? "color-mix(in srgb, var(--mint) 8%, transparent)" : "transparent" }}>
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
                                  <div className="truncate text-[0.88rem] font-semibold" style={{ textDecoration: isDone ? "line-through" : "none", opacity: isDone ? 0.6 : 1 }}>
                                    <span className="mr-1.5 inline-flex align-middle" aria-hidden>
                                      <StepGlyph category={s.category} size={15} style={{ color: "var(--muted)" }} />
                                    </span>
                                    {s.name}
                                  </div>
                                  {s.notes && <div className="muted truncate text-[0.72rem]">{s.notes}</div>}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
                {allDone ? (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl px-3.5 py-3" style={{ background: "color-mix(in srgb, var(--mint) 12%, transparent)", border: "1px solid color-mix(in srgb, var(--mint) 30%, transparent)" }}>
                    <p className="text-[0.84rem] font-semibold">
                      {totalDone} for {totalDone}. Routine complete — go be smug about it.
                    </p>
                    <Link href="/progress" className="btn btn-ghost btn-sm">
                      Log a check-in <ChevronRight size={14} />
                    </Link>
                  </div>
                ) : (
                  <p className="faint mt-3 text-center text-[0.74rem]">
                    {todayDone(totalDone)} {totalDone === 0 ? "Tap your first step whenever you're ready." : totalDone >= totalSteps - 1 ? "One left. Finish line in sight." : "Future you says thanks."}
                  </p>
                )}
              </>
            )}
          </section>

          <div className="flex items-center justify-between md:hidden">
            <span className="faint text-[0.76rem]">Small steps. Zero subscription.</span>
            <Link href="/progress" className="btn btn-ghost btn-sm">
              Progress <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        {/* ── Right rail ──────────────────────────────────────────────── */}
        <aside className="space-y-4 lg:col-span-4">
          {/* Streak */}
          <section className="glass card-pad rise rise-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="kicker">Consistency</p>
                <div className="mt-1.5 flex items-baseline gap-2">
                  <span className="font-display tnum text-[2.6rem] font-semibold leading-none">{streak}</span>
                  <span className="muted text-[0.86rem] font-medium">day{streak === 1 ? "" : "s"} in a row</span>
                </div>
              </div>
              <div className="grid h-11 w-11 place-items-center rounded-2xl" style={{ background: "color-mix(in srgb, var(--peach) 18%, transparent)", color: "var(--peach)" }}>
                <Flame size={22} />
              </div>
            </div>
            <div className="mt-4 flex items-end justify-between gap-1.5">
              {week.map((d) => {
                const isToday = d.dateKey === today;
                const dim = d.rest;
                return (
                  <div key={d.dateKey} className="flex flex-1 flex-col items-center gap-1.5">
                    <div
                      className="week-bar relative flex h-11 w-full items-center justify-center overflow-hidden rounded-xl"
                      title={`${relativeDay(d.dateKey, today)}: ${d.rest ? "rest day" : `${d.done}/${d.scheduled} steps`}${d.hasPhoto ? " · check-in" : ""}`}
                      style={{
                        background: d.rest
                          ? "var(--track)"
                          : d.ratio >= 1
                            ? "var(--mint-deep)"
                            : d.ratio > 0
                              ? `linear-gradient(to top, color-mix(in srgb, var(--mint) 55%, transparent) ${Math.round(d.ratio * 100)}%, var(--track) ${Math.round(d.ratio * 100)}%)`
                              : "var(--track)",
                        border: isToday ? "1.5px solid var(--ink)" : "1px solid var(--chip-border)",
                        "--i": week.findIndex((x) => x.dateKey === d.dateKey),
                      } as React.CSSProperties}
                    >
                      <span className="text-[0.7rem] font-bold" style={{ color: d.ratio >= 1 ? "var(--bg)" : d.ratio > 0 ? "var(--ink)" : "var(--faint)" }}>
                        {d.done > 0 ? d.done : ""}
                      </span>
                      {d.hasPhoto && <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full" style={{ background: "var(--accent)" }} />}
                    </div>
                    <span className="text-[0.68rem] font-semibold" style={{ color: isToday ? "var(--ink)" : "var(--faint)" }}>
                      {dayName(d.dateKey).slice(0, 1)}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Stat label="30-day rhythm" value={monthSched ? `${consistency}%` : "—"} sub={monthSched ? `${monthDone} of ${monthSched} steps` : "Log a step to start"} icon={<Droplets size={13} />} accent="var(--mint-deep)" />
              <Stat label="Check-ins" value={photos.length} sub={photos.length === 0 ? "None yet" : `Last: ${relativeDay(latest!.dateKey, today).toLowerCase()}`} icon={<Camera size={13} />} accent="var(--accent)" />
            </div>
          </section>

          {/* Mood */}
          <section className="glass card-pad rise rise-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="kicker">Today&apos;s vibe</p>
                <h2 className="font-display mt-1 text-[1.2rem] font-semibold">How&apos;s your skin feeling?</h2>
              </div>
              {feelingToday && <span className="chip chip-accent">Logged</span>}
            </div>
            <div className="mt-3 flex justify-between gap-1 sm:gap-1.5">
              {MOODS.map((m) => {
                const active = feelingToday?.mood === m.value;
                const MoodIcon = MOOD_ICONS[m.value];
                return (
                  <button
                    key={m.value}
                    type="button"
                    onClick={() => onMood(m.value)}
                    aria-pressed={active}
                    aria-label={`${m.label} mood`}
                    className="mood-btn flex flex-1 flex-col items-center gap-1.5 rounded-2xl px-1 py-2.5 transition-all duration-300 hover:-translate-y-0.5 active:scale-90"
                    style={{
                      background: active ? "color-mix(in srgb, var(--accent) 14%, transparent)" : "var(--chip)",
                      border: `1px solid ${active ? "color-mix(in srgb, var(--accent) 55%, transparent)" : "var(--chip-border)"}`,
                    }}
                  >
                    <span className={`inline-flex ${active ? "pop-in" : ""}`} style={{ color: active ? "var(--accent)" : "var(--muted)" }}>
                      <MoodIcon size={22} strokeWidth={1.9} aria-hidden="true" />
                    </span>
                    <span className="text-[0.68rem] font-semibold" style={{ color: active ? "var(--ink)" : "var(--muted)" }}>
                      {m.label}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="mt-3 flex gap-2">
              <input
                className="input !min-h-[42px] !py-2 text-[0.84rem]"
                placeholder={feelingToday ? "Add a note (e.g. tingly after serum)" : "Add a note — pick a mood first"}
                value={noteDraft}
                maxLength={140}
                onChange={(e) => setNoteDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    void saveNote();
                  }
                }}
                aria-label="Skin feeling note for today"
              />
              <button type="button" className="btn btn-sm" onClick={saveNote} aria-label="Save note">
                Save
              </button>
            </div>
          </section>

          {/* Shelf spotlight */}
          <section className="glass card-pad" data-reveal>
            <div className="flex items-center justify-between gap-2">
              <p className="kicker">Shelf spotlight</p>
              <Link href="/products" className="inline-link -my-1 text-[0.78rem] font-semibold" style={{ color: "var(--accent-deep)", textDecoration: "none" }}>
                View shelf
              </Link>
            </div>
            {shelfSpotlight && spotlightAnalysis ? (
              <Link href="/products" className="mt-3 flex items-center gap-3" style={{ textDecoration: "none", color: "inherit" }}>
                <ScoreRing value={spotlightAnalysis.score} size={64} stroke={6} />
                <div className="min-w-0 flex-1">
                  <p className="faint text-[0.7rem] font-semibold uppercase tracking-[0.1em]">{shelfSpotlight.brand}</p>
                  <p className="font-display truncate text-[1.02rem] font-semibold leading-tight">{shelfSpotlight.name}</p>
                  <p className="muted mt-0.5 text-[0.78rem]">{spotlightAnalysis.verdict.label} for your skin profile</p>
                </div>
                <ChevronRight size={18} style={{ color: "var(--faint)" }} />
              </Link>
            ) : (
              <div className="mt-3">
                <p className="muted text-[0.85rem] leading-relaxed">
                  Scan a barcode, snap a label or paste an INCI list. We&apos;ll explain the ingredients that matter — and quietly flag anything that clashes with your skin.
                </p>
                <Link href="/products/scan" className="btn btn-sm btn-mint mt-3">
                  <FlaskConical size={15} /> Scan a product
                </Link>
              </div>
            )}
          </section>

          {/* Manifesto / free sticker */}
          <section className="glass-tint relative overflow-hidden p-5" data-reveal>
            <div className="pointer-events-none absolute -bottom-10 -right-8 h-36 w-36 rounded-full opacity-40" style={{ background: "radial-gradient(circle, color-mix(in srgb, var(--accent) 16%, transparent), transparent 70%)" }} />
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="kicker">The cheeky promise</p>
                <h2 className="font-display mt-1.5 text-[1.35rem] font-semibold leading-tight">
                  Free forever. <br /> No account. No nonsense.
                </h2>
              </div>
              <Leaf size={22} className="spin-slow flex-none" style={{ color: "var(--mint-deep)" }} />
            </div>
            <p className="muted mt-2 text-[0.84rem] leading-relaxed">
              No premium tier hiding your own history. No dark patterns. No selling your face to the highest bidder. Just skincare that works for you.
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <PeelSticker />
              <Link href="/privacy" className="inline-link inline-flex items-center gap-1 text-[0.78rem] font-semibold" style={{ color: "var(--ink)", textDecoration: "none" }}>
                <ShieldCheck size={14} /> How we keep it private
              </Link>
            </div>
          </section>

          <p className="faint px-2 text-center text-[0.72rem] leading-relaxed">
            Cheeky gives visual estimates and general ingredient info — not medical advice. Be gentle with your skin and see a professional for persistent concerns.
          </p>
        </aside>
      </div>
    </div>
  );
}

function todayDone(n: number): string {
  if (n === 0) return "Fresh slate.";
  if (n === 1) return "Off the mark.";
  return "Building momentum.";
}

function TodaySkeleton() {
  return (
    <div className="pb-4" aria-busy="true" aria-label="Loading your day">
      <div className="page-head space-y-3">
        <Skeleton className="h-3 w-36" />
        <Skeleton className="h-11 w-72 max-w-full" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <Skeleton className="h-[230px] w-full !rounded-[28px]" />
          <Skeleton className="h-[240px] w-full !rounded-[28px]" />
        </div>
        <div className="space-y-4 lg:col-span-4">
          <Skeleton className="h-[260px] w-full !rounded-[28px]" />
          <Skeleton className="h-[190px] w-full !rounded-[28px]" />
          <Skeleton className="h-[200px] w-full !rounded-[28px]" />
        </div>
      </div>
    </div>
  );
}
