"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Camera,
  ChevronDown,
  ChevronUp,
  Download,
  FileJson,
  FileSpreadsheet,
  FileText,
  Flame,
  FlaskConical,
  ImageOff,
  Info,
  Lightbulb,
  ListChecks,
  RefreshCw,
  ScanFace,
  ShieldCheck,
  Smile,
  Sparkles,
  Trash2,
  TrendingDown,
  TrendingUp,
  Upload,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { BeforeAfter, ConsistencyHeatmap, TREND_METRICS, TrendChart, usePhotoSrc, type TrendMetric } from "@/components/ProgressCharts";
import {
  EmptyState,
  InlineError,
  Notice,
  ScoreBar,
  SectionTitle,
  Sheet,
  Skeleton,
  Stat,
} from "@/components/ui";
import { CONCERNS, type PhotoEntry, type SyncEnvelope } from "@/lib/types";
import { formatShort, relativeDay, todayKey } from "@/lib/format";
import { adherenceWindow, computeStreak } from "@/lib/routine";
import { buildBackup, buildCsv, buildPdf, downloadBlob, downloadText, trendSummary, validateEnvelope, type ReportInput } from "@/lib/export";
import { exportAll, importReportWarning, previewImportReport } from "@/lib/db";
import { scoreColor } from "@/lib/ingredients";
import { buildProgressStory } from "@/lib/story";
import { shelfHeadline } from "@/lib/shelf";

const LIGHT_LABEL: Record<string, string> = { good: "Good lighting", dim: "Dim lighting", bright: "Bright lighting", uneven: "Uneven lighting" };

export default function ProgressPage() {
  const app = useApp();
  const { ready, profile, photos, products, steps, logs, feelings, removePhoto, replaceFromEnvelope, toast } = app;
  const [metric, setMetric] = useState<TrendMetric>("overall");
  const [showAll, setShowAll] = useState(false);
  const [showAllStory, setShowAllStory] = useState(false);
  const [detailPhoto, setDetailPhoto] = useState<PhotoEntry | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [jsonBusy, setJsonBusy] = useState(false);
  const [pendingImport, setPendingImport] = useState<SyncEnvelope | null>(null);
  const [importBusy, setImportBusy] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const importRef = useRef<HTMLInputElement>(null);
  const today = todayKey();

  const detailSrc = usePhotoSrc(detailPhoto);

  const reportInput = (): ReportInput => ({
    profile,
    photos,
    products,
    steps,
    logs,
    feelings: Object.values(feelings),
    exportedAt: Date.now(),
  });

  const asc = useMemo(() => [...photos].sort((a, b) => a.createdAt - b.createdAt), [photos]);
  const latest = asc[asc.length - 1];
  const first = asc[0];
  const trends = useMemo(() => trendSummary(photos), [photos]);
  const heatDays = useMemo(() => adherenceWindow(84, logs, steps, photos, today), [logs, steps, photos, today]);
  const window30 = useMemo(() => adherenceWindow(30, logs, steps, photos, today), [logs, steps, photos, today]);
  const active30 = window30.filter((d) => !d.rest);
  const done30 = active30.reduce((s, d) => s + d.done, 0);
  const sched30 = active30.reduce((s, d) => s + d.scheduled, 0);
  const consistency30 = sched30 ? Math.round((done30 / sched30) * 100) : 0;
  const streak = useMemo(() => computeStreak(logs, steps, today), [logs, steps, today]);

  const story = useMemo(
    () =>
      buildProgressStory({
        photos,
        products,
        steps,
        logs,
        feelings: Object.values(feelings),
        today,
      }),
    [photos, products, steps, logs, feelings, today],
  );
  const storyEvents = showAllStory ? story.events : story.events.slice(0, 12);

  const onPdf = async () => {
    if (pdfBusy) return;
    setPdfBusy(true);
    try {
      const blob = await buildPdf(reportInput());
      downloadBlob(blob, `cheeky-report-${today}.pdf`);
      toast("Report downloaded. Fancy.", "success");
    } catch {
      toast("We couldn't build the PDF. Try the CSV or JSON backup instead.", "error");
    } finally {
      setPdfBusy(false);
    }
  };

  const onCsv = () => {
    try {
      downloadText(buildCsv(reportInput()), `cheeky-progress-${today}.csv`, "text/csv;charset=utf-8");
      toast("CSV downloaded — opens in Excel, Numbers or Sheets.", "success");
    } catch {
      toast("Couldn't create the CSV. Try again.", "error");
    }
  };

  const onJson = async () => {
    if (jsonBusy) return;
    setJsonBusy(true);
    try {
      const env = await exportAll();
      const backup = buildBackup(reportInput(), env.blobs);
      downloadText(JSON.stringify(backup, null, 2), `cheeky-backup-${today}.json`, "application/json");
      toast("Full backup downloaded — photos included.", "success");
    } catch {
      toast("We couldn't create the backup. Try again.", "error");
    } finally {
      setJsonBusy(false);
    }
  };

  const onImportFile = async (file: File | null | undefined) => {
    setImportError(null);
    if (!file) return;
    try {
      if (file.size > 120 * 1024 * 1024) throw new Error("That file is over 120 MB — too big for the browser to import safely.");
      const text = await file.text();
      let raw: unknown;
      try {
        raw = JSON.parse(text);
      } catch {
        throw new Error("That file isn't valid JSON. Pick a Cheeky backup (.json).");
      }
      const env = validateEnvelope(raw);
      setPendingImport(env);
    } catch (err) {
      setImportError(err instanceof Error ? err.message : "Couldn't read that backup file.");
    } finally {
      if (importRef.current) importRef.current.value = "";
    }
  };

  const confirmImport = async (mode: "merge" | "replace") => {
    if (!pendingImport || importBusy) return;
    setImportBusy(true);
    try {
      const { report } = await replaceFromEnvelope(pendingImport, mode);
      toast(mode === "merge" ? "Backup merged. Newest records won." : "Backup restored. Your device now matches that file.", "success");
      const warning = importReportWarning(report);
      if (warning) toast(warning, "default");
      setPendingImport(null);
    } catch {
      toast("That import didn't finish. Nothing was lost — try again.", "error");
    } finally {
      setImportBusy(false);
    }
  };

  const onDelete = async (id: string) => {
    if (deleteId !== id) {
      setDeleteId(id);
      return;
    }
    await removePhoto(id);
    setDeleteId(null);
    if (detailPhoto?.id === id) setDetailPhoto(null);
    toast("Check-in deleted from this device.", "default");
  };

  if (!ready) {
    return (
      <div className="pb-6" aria-busy="true">
        <div className="page-head space-y-3">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-11 w-64" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-[104px] !rounded-3xl" />
          ))}
        </div>
        <Skeleton className="mt-4 h-[380px] w-full !rounded-[28px]" />
      </div>
    );
  }

  const visibleTimeline = showAll ? [...photos].sort((a, b) => b.createdAt - a.createdAt) : [...photos].sort((a, b) => b.createdAt - a.createdAt).slice(0, 5);
  const overallDelta = trends.overallDelta;

  return (
    <div className="pb-6">
      <div className="page-head">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="kicker">Progress</p>
            <h1 className="page-title mt-1.5">
              The receipts, <span className="gradient-text">not the hype.</span>
            </h1>
            <p className="page-sub">
              Your check-ins, routine consistency and how you felt — all in one place. Export it, back it up, delete it. It&apos;s your data; we just keep it tidy.
            </p>
          </div>
          <Link href="/scan" className="btn btn-primary">
            <Camera size={17} /> New check-in
          </Link>
        </div>
      </div>

      {/* Top stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Check-ins" value={photos.length} sub={first ? `since ${formatShort(first.dateKey)}` : "none yet"} icon={<Camera size={13} />} accent="var(--accent)" />
        <Stat label="Latest overall" value={latest ? latest.overall : "—"} sub={latest ? relativeDay(latest.dateKey, today) : "take your first photo"} icon={<Sparkles size={13} />} accent="var(--lemon)" />
        <Stat
          label="Change"
          value={
            overallDelta === null ? (
              "—"
            ) : (
              <span style={{ color: overallDelta > 0 ? "var(--mint-deep)" : overallDelta < 0 ? "var(--accent-deep)" : "inherit" }}>
                {overallDelta > 0 ? "+" : ""}
                {overallDelta}
              </span>
            )
          }
          sub={overallDelta === null ? "needs two check-ins" : "latest vs earliest"}
          icon={overallDelta !== null && overallDelta < 0 ? <TrendingDown size={13} /> : <TrendingUp size={13} />}
          accent="var(--mint-deep)"
        />
        <Stat label="Consistency" value={sched30 ? `${consistency30}%` : "—"} sub={`last 30 days${streak > 0 ? ` · ${streak}-day streak` : ""}`} icon={<Flame size={13} />} accent="var(--peach)" />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* ── Main column ─────────────────────────────────────────────── */}
        <div className="space-y-4 lg:col-span-8">
          {/* Before/after */}
          <section className="glass card-pad" data-reveal>
            <SectionTitle
              title="Before & after"
              sub={photos.length >= 2 ? "Drag the handle. Same light and angle make the comparison fair." : "Your comparison canvas — ready when you are."}
              action={<span className="chip"><ScanFace size={13} /> {photos.length} photo{photos.length === 1 ? "" : "s"}</span>}
            />
            {photos.length === 0 ? (
              <EmptyState
                icon={<ScanFace size={26} />}
                title="No check-ins to compare yet"
                body="Take your first photo today, then another in a few days. We'll put them side by side with a draggable slider — no filter, no flattery, no judgement."
                action={
                  <Link href="/scan" className="btn btn-primary">
                    <Camera size={17} /> Take my first check-in
                  </Link>
                }
              />
            ) : (
              <BeforeAfter photos={photos} />
            )}
          </section>

          {/* Trend chart */}
          <section className="glass card-pad" data-reveal>
            <SectionTitle
              title="Your trend line"
              sub={photos.length >= 2 ? "Visual estimates over time. Keep the lighting similar to keep the line honest." : "Log a couple of check-ins and a trend line appears here."}
            />
            <div className="mb-4 flex flex-wrap gap-1.5">
              {TREND_METRICS.map((m) => (
                <button
                  key={m.key}
                  type="button"
                  className="chip flex-none transition-all active:scale-95"
                  onClick={() => setMetric(m.key)}
                  aria-pressed={metric === m.key}
                  style={metric === m.key ? { background: "var(--ink)", color: "var(--bg)", borderColor: "transparent" } : undefined}
                >
                  <span className="h-2 w-2 rounded-full" style={{ background: m.color }} />
                  {m.label}
                </button>
              ))}
            </div>
            {photos.length === 0 ? (
              <div className="glass-flat grid place-items-center px-4 py-10 text-center">
                <p className="muted text-[0.84rem]">No data yet — your first check-in plants the flag.</p>
              </div>
            ) : (
              <TrendChart photos={photos} metric={metric} />
            )}
            {photos.length >= 2 && (
              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {[...trends.perConcern]
                  .sort((a, b) => b.delta - a.delta)
                  .slice(0, 3)
                  .map((t) => {
                    const c = CONCERNS.find((x) => x.key === t.key)!;
                    return (
                      <div key={t.key} className="glass-flat flex items-center justify-between gap-2 px-3 py-2.5">
                        <span className="flex items-center gap-1.5 text-[0.78rem] font-semibold">
                          <span className="h-2 w-2 rounded-full" style={{ background: c.color }} /> {c.label}
                        </span>
                        <span className="tnum text-[0.84rem] font-bold" style={{ color: t.delta > 0 ? "var(--mint-deep)" : t.delta < 0 ? "var(--accent-deep)" : "var(--muted)" }}>
                          {t.delta > 0 ? "+" : ""}
                          {t.delta}
                        </span>
                      </div>
                    );
                  })}
              </div>
            )}
          </section>

          {/* Timeline */}
          <section className="glass card-pad" data-reveal>
            <SectionTitle
              title="Check-in timeline"
              sub="Tap a photo for the full breakdown. Delete anything you'd rather not keep."
            />
            {photos.length === 0 ? (
              <EmptyState
                icon={<CalendarDays size={26} />}
                title="Your timeline starts with one photo"
                body="Every check-in gets a date, a score snapshot and a note. Over time it becomes a quiet diary of what your skin is doing."
              />
            ) : (
              <>
                <div className="space-y-2.5">
                  {visibleTimeline.map((p) => (
                    <article key={p.id} className="glass-flat p-3">
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          className="photo-tile !h-[76px] !w-[76px] !flex-none !rounded-2xl !aspect-auto"
                          onClick={() => setDetailPhoto(p)}
                          aria-label={`View check-in from ${formatShort(p.dateKey)}`}
                        >
                          <img src={p.thumb} alt="" />
                        </button>
                        <div className="min-w-0 flex-1 pt-0.5">
                          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
                            <span className="text-[0.9rem] font-bold">{relativeDay(p.dateKey, today)}</span>
                            <span className="faint text-[0.78rem]">{formatShort(p.dateKey)}</span>
                            {p.analysis.confidence < 0.65 && <span className="chip !py-0.5 !text-[0.72rem]">Low confidence</span>}
                          </div>
                          {p.note && <p className="muted mt-1 text-[0.8rem] leading-snug">“{p.note}”</p>}
                        </div>
                        <div className="flex flex-none flex-col items-center gap-1">
                          <button type="button" className="btn btn-icon btn-ghost btn-sm" aria-label={`Open details for ${formatShort(p.dateKey)}`} onClick={() => setDetailPhoto(p)}>
                            <ArrowRight size={16} />
                          </button>
                          <button
                            type="button"
                            className={`btn btn-icon btn-ghost btn-sm btn-danger ${deleteId === p.id ? "!w-auto !px-2.5 !text-[0.78rem] !font-bold !bg-[color-mix(in_srgb,var(--danger)_14%,transparent)]" : ""}`}
                            aria-label={deleteId === p.id ? "Tap again to confirm delete" : `Delete check-in from ${formatShort(p.dateKey)}`}
                            onClick={() => onDelete(p.id)}
                            onBlur={() => setDeleteId((cur) => (cur === p.id ? null : cur))}
                          >
                            {deleteId === p.id ? "Tap again" : <Trash2 size={15} />}
                          </button>
                        </div>
                      </div>
                      <div className="mt-2.5 flex flex-wrap gap-1">
                        {CONCERNS.slice(0, 4).map((c) => (
                          <span key={c.key} className="rounded-full px-2 py-0.5 text-[0.72rem] font-semibold" style={{ background: "var(--chip)", color: "var(--muted)" }} title={c.label}>
                            {c.label} <strong style={{ color: scoreColor(p.scores[c.key]) }}>{p.scores[c.key]}</strong>
                          </span>
                        ))}
                        <span className="rounded-full px-2 py-0.5 text-[0.72rem] font-semibold" style={{ background: "var(--chip)", color: "var(--muted)" }}>
                          Pores <strong style={{ color: scoreColor(p.scores.pores) }}>{p.scores.pores}</strong>
                        </span>
                        <span className="rounded-full px-2 py-0.5 text-[0.72rem] font-semibold" style={{ background: "var(--chip)", color: "var(--muted)" }}>
                          Clear <strong style={{ color: scoreColor(p.scores.breakouts) }}>{p.scores.breakouts}</strong>
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
                {photos.length > 5 && (
                  <button type="button" className="btn btn-ghost btn-sm mt-3 w-full" onClick={() => setShowAll((v) => !v)}>
                    {showAll ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    {showAll ? "Show fewer" : `Show all ${photos.length} check-ins`}
                  </button>
                )}
              </>
            )}
          </section>

          {/* Connected story timeline */}
          <section className="glass card-pad" data-reveal>
            <SectionTitle
              title="Connected timeline"
              sub="Check-ins, routine changes, shelf decisions and notes — in one place, in order. Close timing is not proof of cause and effect."
            />
            {story.events.length === 0 ? (
              <p className="muted text-[0.84rem] leading-relaxed">
                Nothing logged yet. Your check-ins, routine changes, product statuses and notes will gather here as you use Cheeky.
              </p>
            ) : (
              <>
                <div className="space-y-2">
                  {storyEvents.map((ev) => {
                    const Icon = ev.type === "checkin" ? Camera : ev.type === "routine" ? ListChecks : ev.type === "product" ? FlaskConical : Smile;
                    const tint = ev.type === "checkin" ? "var(--accent)" : ev.type === "routine" ? "var(--violet)" : ev.type === "product" ? "var(--mint-deep)" : "var(--lemon)";
                    return (
                      <article key={ev.id} className="glass-flat flex items-start gap-2.5 p-3">
                        <span className="mt-0.5 grid h-8 w-8 flex-none place-items-center rounded-xl" style={{ background: "color-mix(in srgb, " + tint + " 14%, transparent)", color: tint }}>
                          <Icon size={15} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                            <span className="text-[0.84rem] font-bold">{ev.title}</span>
                            <span className="faint text-[0.72rem]">{relativeDay(ev.dateKey, today)}</span>
                            {ev.tone === "watch" && <span className="chip !py-0.5 !text-[0.72rem]">Worth a look</span>}
                          </div>
                          <p className="muted mt-0.5 text-[0.8rem] leading-snug">{ev.detail}</p>
                          {ev.meta && <p className="faint mt-0.5 text-[0.72rem]">{ev.meta}</p>}
                        </div>
                      </article>
                    );
                  })}
                </div>
                {story.events.length > 12 && (
                  <button type="button" className="btn btn-ghost btn-sm mt-3 w-full" onClick={() => setShowAllStory((v) => !v)}>
                    {showAllStory ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    {showAllStory ? "Show fewer" : `Show all ${story.events.length} timeline events`}
                  </button>
                )}
              </>
            )}
          </section>
        </div>

        {/* ── Sidebar ─────────────────────────────────────────────────── */}
        <aside className="space-y-4 lg:col-span-4">
          {/* Connected story */}
          <section className="glass-tint p-5" data-reveal>
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-2xl" style={{ background: "var(--chip)" }}>
                <Lightbulb size={17} style={{ color: "var(--lemon)" }} />
              </span>
              <div>
                <p className="kicker">Connected progress</p>
                <h2 className="font-display text-[1.2rem] font-semibold leading-tight">The story so far</h2>
              </div>
            </div>
            <div className="mt-3.5 space-y-2.5">
              {story.threads.map((t) => (
                <div key={t.id} className="flex items-start gap-2.5 text-[0.84rem] leading-relaxed">
                  <span className="mt-[7px] h-1.5 w-1.5 flex-none rounded-full" style={{ background: t.tone === "good" ? "var(--mint-deep)" : t.tone === "watch" ? "var(--accent-deep)" : "var(--violet)" }} />
                  <span>
                    <strong className="font-semibold">{t.label}.</strong> {t.text}
                  </span>
                </div>
              ))}
            </div>
            {story.connections.length > 0 && (
              <div className="mt-3 border-t pt-3" style={{ borderColor: "var(--line)" }}>
                <p className="kicker mb-1.5">Nearby in time</p>
                <div className="space-y-2">
                  {story.connections.map((c, i) => (
                    <p key={i} className="muted text-[0.78rem] leading-relaxed">{c}</p>
                  ))}
                </div>
              </div>
            )}
            <p className="faint mt-3 text-[0.72rem] leading-relaxed">Descriptions, not diagnoses. Photos and routines are noisy data and timing is not proof of cause and effect — trust your skin and a professional over any single number.</p>
          </section>

          {/* Shelf status */}
          <section className="glass card-pad" data-reveal>
            <SectionTitle
              title="Your shelf, honestly"
              sub={story.shelf.entries.length > 0 ? `${shelfHeadline(story.shelf)}. What you own, what you use and what you stopped.` : "What you own, what you use and what you stopped."}
              action={
                <Link href="/products" className="btn btn-ghost btn-sm">
                  Shelf <ArrowRight size={13} />
                </Link>
              }
            />
            {story.shelf.entries.length === 0 ? (
              <p className="muted text-[0.84rem] leading-relaxed">
                Nothing saved yet. Add a product from the shelf and set whether you&apos;re using it, trying it or stopped — future you will thank you.
              </p>
            ) : (
              <div className="space-y-2">
                {story.shelf.entries.map((e) => (
                  <div key={e.product.id} className="glass-flat px-3 py-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-[0.84rem] font-semibold">{e.product.name}</p>
                        <p className="faint truncate text-[0.72rem]">{e.product.brand}</p>
                      </div>
                      <span className="chip !py-0.5 !text-[0.72rem] font-semibold">{e.label}</span>
                    </div>
                    <p className="muted mt-1 text-[0.78rem] leading-snug">
                      {e.reason
                        ? `Why: ${e.reason}`
                        : e.inRoutine
                          ? `In routine: ${e.linkedSteps.map((st) => `${st.period} ${st.name}`).join(", ")}`
                          : e.status === "unset"
                            ? "Not linked to a routine step yet."
                            : "No reason noted yet — add one on the product page."}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Consistency heatmap */}
          <section className="glass card-pad" data-reveal>
            <SectionTitle title="Routine rhythm" sub="Last 12 weeks. The calendar remembers even when you don't." />
            <ConsistencyHeatmap days={heatDays} />
          </section>

          {/* Exports */}
          <section className="glass card-pad">
            <SectionTitle title="Take it with you" sub="Reports, spreadsheets and a full backup. No lock-in, ever." />
            <div className="space-y-2">
              <button type="button" className="link-row w-full text-left" onClick={onPdf} disabled={pdfBusy} aria-busy={pdfBusy}>
                <span className="grid h-10 w-10 flex-none place-items-center rounded-2xl" style={{ background: "color-mix(in srgb, var(--accent) 18%, transparent)", color: "var(--accent-deep)" }}>
                  {pdfBusy ? <RefreshCw size={18} className="animate-spin" /> : <FileText size={18} />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[0.9rem] font-bold">{pdfBusy ? "Building report…" : "Progress report (PDF)"}</span>
                  <span className="muted block text-[0.78rem] leading-snug">Photo timeline, trends, routine and shelf — pretty enough to show your dermatologist.</span>
                </span>
                <Download size={16} style={{ color: "var(--faint)" }} />
              </button>
              <button type="button" className="link-row w-full text-left" onClick={onCsv}>
                <span className="grid h-10 w-10 flex-none place-items-center rounded-2xl" style={{ background: "color-mix(in srgb, var(--mint) 18%, transparent)", color: "var(--mint-deep)" }}>
                  <FileSpreadsheet size={18} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[0.9rem] font-bold">Daily log (CSV)</span>
                  <span className="muted block text-[0.78rem] leading-snug">Scores, routine ticks, moods and notes by date, plus your shelf.</span>
                </span>
                <Download size={16} style={{ color: "var(--faint)" }} />
              </button>
              <button type="button" className="link-row w-full text-left" onClick={onJson} disabled={jsonBusy} aria-busy={jsonBusy}>
                <span className="grid h-10 w-10 flex-none place-items-center rounded-2xl" style={{ background: "color-mix(in srgb, var(--violet) 18%, transparent)", color: "var(--violet)" }}>
                  {jsonBusy ? <RefreshCw size={18} className="animate-spin" /> : <FileJson size={18} />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[0.9rem] font-bold">{jsonBusy ? "Packing your photos…" : "Full backup (JSON)"}</span>
                  <span className="muted block text-[0.78rem] leading-snug">Everything, including photos. Restore it on any device running Cheeky.</span>
                </span>
                <Download size={16} style={{ color: "var(--faint)" }} />
              </button>
              <button type="button" className="link-row w-full text-left" onClick={() => importRef.current?.click()}>
                <span className="grid h-10 w-10 flex-none place-items-center rounded-2xl" style={{ background: "color-mix(in srgb, var(--lemon) 22%, transparent)", color: "var(--warn)" }}>
                  <Upload size={18} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[0.9rem] font-bold">Import a backup</span>
                  <span className="muted block text-[0.78rem] leading-snug">Bring a Cheeky backup back in — merge safely or replace this device&apos;s data.</span>
                </span>
              </button>
              <input ref={importRef} type="file" accept="application/json,.json" className="sr-only" aria-label="Choose a Cheeky backup file to import" onChange={(e) => onImportFile(e.target.files?.[0])} />
            </div>

            {importError && (
              <div className="mt-3">
                <InlineError>{importError}</InlineError>
              </div>
            )}

            {pendingImport && (
              <div className="mt-3 rounded-2xl p-4" style={{ background: "var(--chip)", border: "1px solid var(--chip-border)" }}>
                <p className="text-[0.84rem] font-bold">Found a backup</p>
                <p className="muted mt-1 text-[0.8rem] leading-relaxed">
                  {pendingImport.photos.length} check-in{pendingImport.photos.length === 1 ? "" : "s"} · {pendingImport.products.length} product{pendingImport.products.length === 1 ? "" : "s"} · {pendingImport.steps.length} routine step{pendingImport.steps.length === 1 ? "" : "s"} · {pendingImport.feelings.length} mood log{pendingImport.feelings.length === 1 ? "" : "s"}.
                </p>
                <p className="muted mt-1 text-[0.78rem] leading-relaxed">
                  <strong>Merge</strong> keeps what&apos;s on this device and adds the latest of each record. <strong>Replace</strong> wipes local data first.
                </p>
                {(() => {
                  const preview = previewImportReport(pendingImport);
                  const warn = importReportWarning(preview);
                  if (!warn) return null;
                  return (
                    <div className="mt-2">
                      <Notice tone="warn">
                        <strong>Heads up before importing:</strong> {warn}
                      </Notice>
                    </div>
                  );
                })()}
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => confirmImport("merge")} disabled={importBusy}>
                    {importBusy ? "Importing…" : "Merge into my data"}
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm btn-danger" onClick={() => confirmImport("replace")} disabled={importBusy}>
                    Replace everything
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setPendingImport(null)} disabled={importBusy}>
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </section>

          <Notice tone="good">
            <strong>Nothing here is uploaded.</strong> Exports are created in your browser and saved straight to your device. Want a second copy on another device? Use the optional encrypted sync key in Settings or import a backup.
          </Notice>

          <div className="flex items-center justify-between gap-2 px-1">
            <span className="faint inline-flex items-center gap-1.5 text-[0.78rem]">
              <ShieldCheck size={13} /> Private by default
            </span>
            <Link href="/settings" className="btn btn-ghost btn-sm">
              Sync & data <ArrowRight size={14} />
            </Link>
          </div>
        </aside>
      </div>

      {/* Photo detail sheet */}
      <Sheet
        open={!!detailPhoto}
        onClose={() => setDetailPhoto(null)}
        title={detailPhoto ? `Check-in · ${relativeDay(detailPhoto.dateKey, today)}` : ""}
        subtitle={detailPhoto ? `${formatShort(detailPhoto.dateKey)} · ${LIGHT_LABEL[detailPhoto.analysis.lighting] || detailPhoto.analysis.lighting} · Confidence ${Math.round(detailPhoto.analysis.confidence * 100)}%` : ""}
      >
        {detailPhoto && (
          <div className="space-y-4">
            <div className="relative overflow-hidden rounded-3xl" style={{ background: "#0a0a0c", border: "1px solid var(--glass-border)" }}>
              {detailSrc.src ? (
                <img src={detailSrc.src} alt={`Check-in from ${formatShort(detailPhoto.dateKey)}`} className="max-h-[46dvh] w-full object-contain" />
              ) : (
                <div className="grid h-56 place-items-center"><ImageOff /></div>
              )}
              {detailPhoto.overall >= 0 && (
                <div className="absolute right-3 top-3 rounded-2xl px-3 py-2 text-center" style={{ background: "rgba(10,10,12,0.72)", color: "white", backdropFilter: "blur(10px)" }}>
                  <div className="font-display tnum text-2xl font-semibold leading-none">{detailPhoto.overall}</div>
                  <div className="text-[0.72rem] font-bold uppercase tracking-[0.14em] opacity-70">overall</div>
                </div>
              )}
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {CONCERNS.map((c) => (
                <ScoreBar key={c.key} label={c.label} value={detailPhoto.scores[c.key]} color={c.color} />
              ))}
            </div>
            <div>
              <p className="kicker mb-2">What we saw</p>
              <ul className="space-y-1.5">
                {detailPhoto.analysis.notes.map((n, i) => (
                  <li key={i} className="flex items-start gap-2 text-[0.84rem] leading-relaxed">
                    <span className="mt-[7px] h-1.5 w-1.5 flex-none rounded-full" style={{ background: "var(--accent)" }} /> {n}
                  </li>
                ))}
              </ul>
            </div>
            {detailPhoto.note && (
              <div className="glass-flat px-3.5 py-3 text-[0.84rem]">
                <p className="kicker mb-1">Your note</p>
                {detailPhoto.note}
              </div>
            )}
            <p className="faint flex items-start gap-1.5 text-[0.78rem] leading-relaxed">
              <Info size={13} className="mt-0.5 flex-none" /> Visual estimate from colour and texture signals — not a diagnosis. Lighting and camera processing affect every score.
            </p>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                className={`btn btn-ghost btn-danger btn-sm ${deleteId === detailPhoto.id ? "!bg-[color-mix(in_srgb,var(--danger)_14%,transparent)] !font-bold" : ""}`}
                onClick={() => onDelete(detailPhoto.id)}
              >
                <Trash2 size={15} /> {deleteId === detailPhoto.id ? "Tap again to delete" : "Delete check-in"}
              </button>
              <button type="button" className="btn btn-sm" onClick={() => setDetailPhoto(null)}>
                Close
              </button>
            </div>
          </div>
        )}
      </Sheet>
    </div>
  );
}
