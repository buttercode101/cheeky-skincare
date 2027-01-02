"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { ChevronsLeftRight, ImageOff } from "lucide-react";
import type { ConcernKey, DayAdherence, PhotoEntry } from "@/lib/types";
import { CONCERNS } from "@/lib/types";
import { getPhotoBlob } from "@/lib/db";
import { formatShort, fromKey, relativeDay, todayKey } from "@/lib/format";

/** Resolve a photo's full-size blob to an object URL (falls back to the inline thumb). */
export function usePhotoSrc(photo: PhotoEntry | null | undefined): { src: string | null; fullLoaded: boolean } {
  const [src, setSrc] = useState<string | null>(photo?.thumb || null);
  const [fullLoaded, setFullLoaded] = useState(false);
  useEffect(() => {
    let alive = true;
    let url: string | null = null;
    setFullLoaded(false);
    if (!photo) {
      setSrc(null);
      return;
    }
    setSrc(photo.thumb || null);
    (async () => {
      try {
        const blob = await getPhotoBlob(photo.id);
        if (!alive || !blob) return;
        url = URL.createObjectURL(blob);
        setSrc(url);
        setFullLoaded(true);
      } catch {
        /* keep thumb */
      }
    })();
    return () => {
      alive = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [photo]);
  return { src, fullLoaded };
}

export function BeforeAfter({ photos }: { photos: PhotoEntry[] }) {
  const asc = useMemo(() => [...photos].sort((a, b) => a.createdAt - b.createdAt), [photos]);
  const [beforeId, setBeforeId] = useState<string>("");
  const [afterId, setAfterId] = useState<string>("");
  const [pct, setPct] = useState(50);
  const [dragging, setDragging] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (asc.length === 0) return;
    setBeforeId((cur) => (asc.some((p) => p.id === cur) ? cur : asc[0].id));
    setAfterId((cur) => (asc.some((p) => p.id === cur) ? cur : asc[asc.length - 1].id));
  }, [asc]);

  const before = asc.find((p) => p.id === beforeId) || asc[0];
  const after = asc.find((p) => p.id === afterId) || asc[asc.length - 1];
  const beforeSrc = usePhotoSrc(before);
  const afterSrc = usePhotoSrc(after);

  if (asc.length === 0) return null;

  if (asc.length === 1) {
    return (
      <div>
        <div className="photo-tile !aspect-[4/3] !rounded-3xl">
          {beforeSrc.src ? <img src={beforeSrc.src} alt={`Check-in from ${formatShort(before.dateKey)}`} /> : <div className="grid h-full w-full place-items-center"><ImageOff /></div>}
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-black/65 to-transparent p-3 text-white">
            <span className="text-[0.78rem] font-semibold">{relativeDay(before.dateKey)} · {formatShort(before.dateKey)}</span>
            <span className="rounded-full bg-white/20 px-2.5 py-1 text-[0.78rem] font-bold backdrop-blur-sm">Overall {before.overall}</span>
          </div>
        </div>
        <p className="muted mt-3 text-center text-[0.84rem]">Log one more check-in to unlock the draggable before/after comparison.</p>
      </div>
    );
  }

  const selectValue = (id: string) => asc.find((p) => p.id === id);

  const updateFromClientX = (clientX: number) => {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect) return;
    const next = ((clientX - rect.left) / rect.width) * 100;
    setPct(Math.max(0, Math.min(100, next)));
  };

  const delta = before && after ? after.overall - before.overall : 0;

  return (
    <div>
      <div
        ref={frameRef}
        className="compare-frame relative aspect-[4/3] w-full cursor-ew-resize touch-pan-y select-none overflow-hidden rounded-[26px] sm:aspect-[16/10]"
        data-dragging={dragging ? "true" : undefined}
        style={{ background: "#0a0a0c", border: "1px solid var(--glass-border)" }}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          setDragging(true);
          (e.currentTarget as HTMLDivElement).setPointerCapture?.(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (dragging) updateFromClientX(e.clientX);
        }}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
      >
        {beforeSrc.src ? (
          <img src={beforeSrc.src} alt={`Before: check-in from ${formatShort(before.dateKey)}`} className="absolute inset-0 h-full w-full object-cover" draggable={false} />
        ) : (
          <div className="absolute inset-0 grid place-items-center text-white/50"><ImageOff /></div>
        )}
        {afterSrc.src && (
          <div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${pct}%)` }}>
            <img src={afterSrc.src} alt={`After: check-in from ${formatShort(after.dateKey)}`} className="absolute inset-0 h-full w-full object-cover" draggable={false} />
          </div>
        )}

        {/* Labels */}
        <div className="pointer-events-none absolute left-3 top-3 rounded-full px-2.5 py-1 text-[0.72rem] font-bold text-white shadow-lg" style={{ background: "rgba(10,10,12,0.6)", backdropFilter: "blur(8px)" }}>
          Before<span className="hidden min-[400px]:inline"> · {formatShort(before.dateKey)}</span>
        </div>
        <div className="pointer-events-none absolute right-3 top-3 rounded-full px-2.5 py-1 text-[0.72rem] font-bold text-white shadow-lg" style={{ background: "rgba(10,10,12,0.6)", backdropFilter: "blur(8px)" }}>
          After<span className="hidden min-[400px]:inline"> · {formatShort(after.dateKey)}</span>
        </div>
        <div className="pointer-events-none absolute bottom-3 left-3 flex gap-1.5">
          <span className="rounded-full px-2.5 py-1 text-[0.72rem] font-bold text-white" style={{ background: "rgba(10,10,12,0.6)" }}>Overall {before.overall}</span>
          <span className="rounded-full px-2.5 py-1 text-[0.72rem] font-bold" style={{ background: "rgba(250,249,246,0.94)", color: "#141416" }}>
            Overall {after.overall}
            {delta !== 0 && <span style={{ color: delta > 0 ? "var(--mint-deep)" : "var(--danger)" }}> ({delta > 0 ? "+" : ""}{delta})</span>}
          </span>
        </div>

        {/* Divider + handle */}
        <div className="pointer-events-none absolute inset-y-0 z-10" style={{ left: `${pct}%` }}>
          <div className="absolute inset-y-0 -left-px w-[2px] bg-white/90 shadow-[0_0_14px_rgba(255,255,255,0.75)]" />
          <div
            className="compare-handle absolute left-1/2 top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-[#141416] shadow-xl transition-transform"
            style={{ background: "rgba(255,255,255,0.95)", border: "2px solid rgba(255,255,255,0.9)", transform: dragging ? "translate(-50%, -50%) scale(1.12)" : undefined }}
          >
            <ChevronsLeftRight size={19} strokeWidth={2.4} />
          </div>
        </div>

        {/* Accessible slider */}
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={Math.round(pct)}
          onChange={(e) => setPct(Number(e.target.value))}
          className="compare-range"
          aria-label="Drag to compare before and after photos"
          aria-valuetext={`${Math.round(pct)}% before photo visible`}
        />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <label className="sr-only" htmlFor="compare-before">Before photo</label>
        <select id="compare-before" className="select !min-h-[44px] !py-2 text-[0.84rem]" value={before.id} onChange={(e) => setBeforeId(e.target.value)}>
          {asc.map((p) => (
            <option key={p.id} value={p.id}>
              {formatShort(p.dateKey)} · {p.overall}
            </option>
          ))}
        </select>
        <label className="sr-only" htmlFor="compare-after">After photo</label>
        <select id="compare-after" className="select !min-h-[44px] !py-2 text-[0.84rem]" value={after.id} onChange={(e) => setAfterId(e.target.value)}>
          {asc.map((p) => (
            <option key={p.id} value={p.id}>
              {formatShort(p.dateKey)} · {p.overall}
            </option>
          ))}
        </select>
      </div>
      <div className="faint mt-2 flex items-center justify-between gap-2 text-[0.72rem]">
        <span>Drag the handle — or use the slider with your keyboard.</span>
        {selectValue(before.id) && selectValue(after.id) && before.id === after.id && <span>Tip: pick two different dates.</span>}
      </div>
    </div>
  );
}

export type TrendMetric = "overall" | ConcernKey;

export const TREND_METRICS: { key: TrendMetric; label: string; color: string }[] = [
  { key: "overall", label: "Overall", color: "var(--chart-overall)" },
  ...CONCERNS.map((c) => ({ key: c.key as TrendMetric, label: c.label, color: c.color })),
];

export function TrendChart({ photos, metric }: { photos: PhotoEntry[]; metric: TrendMetric }) {
  const id = useId().replace(/[:]/g, "");
  const meta = TREND_METRICS.find((m) => m.key === metric)!;
  const asc = useMemo(() => [...photos].sort((a, b) => a.createdAt - b.createdAt), [photos]);
  const W = 620;
  const H = 220;
  const padL = 34;
  const padR = 16;
  const padT = 18;
  const padB = 34;

  if (asc.length === 0) return null;
  const values = asc.map((p) => (metric === "overall" ? p.overall : p.scores[metric]));
  const dataMin = Math.min(...values);
  const dataMax = Math.max(...values);
  const lo = Math.max(0, Math.floor((dataMin - 8) / 10) * 10);
  const hi = Math.min(100, Math.max(lo + 20, Math.ceil((dataMax + 8) / 10) * 10));
  const span = Math.max(1, hi - lo);
  const x = (i: number) => (asc.length === 1 ? padL + (W - padL - padR) / 2 : padL + (i / (asc.length - 1)) * (W - padL - padR));
  const y = (v: number) => padT + (1 - (v - lo) / span) * (H - padT - padB);
  const pts = values.map((v, i) => [x(i), y(v)] as const);
  const linePath = pts.map(([px, py], i) => `${i === 0 ? "M" : "L"}${px.toFixed(1)},${py.toFixed(1)}`).join(" ");
  const areaPath = `${linePath} L${pts[pts.length - 1][0].toFixed(1)},${H - padB} L${pts[0][0].toFixed(1)},${H - padB} Z`;
  const ticks = Array.from({ length: 5 }, (_, i) => lo + (span * i) / 4);
  const labelEvery = asc.length <= 7 ? 1 : Math.ceil(asc.length / 6);
  const latest = values[values.length - 1];
  const earliest = values[0];
  const delta = latest - earliest;

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-end justify-between gap-2">
        <div className="flex items-baseline gap-2">
          <span className="font-display tnum text-[2rem] font-semibold leading-none" style={{ color: meta.color }}>
            {latest}
          </span>
          <span className="muted text-[0.8rem]">latest {meta.label.toLowerCase()}</span>
        </div>
        {asc.length > 1 && (
          <span className="chip" style={{ color: delta > 0 ? "var(--mint-deep)" : delta < 0 ? "var(--accent-deep)" : "var(--muted)" }}>
            {delta > 0 ? "▲" : delta < 0 ? "▼" : "•"} {delta > 0 ? "+" : ""}
            {delta} since first check-in
          </span>
        )}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full overflow-visible" role="img" aria-label={`${meta.label} trend across ${asc.length} check-in${asc.length === 1 ? "" : "s"}`}>
        <defs>
          <linearGradient id={`area-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={meta.color} stopOpacity="0.34" />
            <stop offset="100%" stopColor={meta.color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={padL} x2={W - padR} y1={y(t)} y2={y(t)} stroke="var(--line)" strokeDasharray="3 5" />
            <text x={padL - 8} y={y(t) + 3.5} textAnchor="end" fontSize="11" fill="var(--faint)">
              {Math.round(t)}
            </text>
          </g>
        ))}
        {asc.length > 1 && <path d={areaPath} fill={`url(#area-${id})`} className="trend-area" />}
        {asc.length > 1 && (
          <path
            d={linePath}
            fill="none"
            stroke={meta.color}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            className="trend-line"
          />
        )}
        {pts.map(([px, py], i) => (
          <g key={asc[i].id}>
            <circle
              cx={px}
              cy={py}
              r={asc.length > 24 ? 3.5 : 5.5}
              fill="var(--bg)"
              stroke={meta.color}
              strokeWidth="3"
              className="trend-dot"
              style={{ "--i": i } as React.CSSProperties}
            >
              <title>{`${formatShort(asc[i].dateKey)}: ${values[i]}`}</title>
            </circle>
            {i % labelEvery === 0 || i === asc.length - 1 ? (
              <text x={px} y={H - 10} textAnchor={i === 0 ? "start" : i === asc.length - 1 && asc.length > 1 ? "end" : "middle"} fontSize="11" fill="var(--faint)">
                {formatShort(asc[i].dateKey)}
              </text>
            ) : null}
          </g>
        ))}
      </svg>
    </div>
  );
}

export function ConsistencyHeatmap({ days }: { days: DayAdherence[] }) {
  const today = todayKey();
  if (days.length === 0) return null;
  const firstDow = fromKey(days[0].dateKey).getDay();
  const cells: (DayAdherence | null)[] = [
    ...Array.from({ length: firstDow }, () => null),
    ...days,
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (DayAdherence | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

  const weeksCount = weeks.length;
  const photoCount = days.filter((d) => d.hasPhoto).length;
  const activeDays = days.filter((d) => !d.rest);
  const fullDays = activeDays.filter((d) => d.ratio >= 1).length;

  return (
    <div>
      <div className="flex gap-2">
        <div className="grid grid-rows-7 gap-[4px] pr-0.5 text-[0.72rem] font-semibold" style={{ color: "var(--faint)" }}>
          {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
            <span key={i} className="flex h-[15px] items-center leading-none sm:h-[18px]">
              {i % 2 === 1 ? d : ""}
            </span>
          ))}
        </div>
        <div className="grid flex-1 gap-[4px]" style={{ gridTemplateColumns: `repeat(${weeksCount}, minmax(0, 1fr))` }}>
          {weeks.map((week, wi) => (
            <div key={wi} className="grid grid-rows-7 gap-[4px]">
              {week.map((d, di) => {
                if (!d) return <span key={di} className="h-[15px] sm:h-[18px]" />;
                const isToday = d.dateKey === today;
                const pct = Math.round(d.ratio * 100);
                const background = d.rest
                  ? "var(--track)"
                  : d.ratio >= 1
                    ? "var(--mint-deep)"
                    : d.ratio > 0
                      ? `linear-gradient(to top, color-mix(in srgb, var(--mint) 72%, transparent) ${pct}%, var(--track) ${pct}%)`
                      : "var(--track)";
                const title = `${relativeDay(d.dateKey)} · ${d.rest ? "rest day" : `${d.done}/${d.scheduled} steps (${pct}%)`}${d.hasPhoto ? ` · check-in ${d.photoScore}` : ""}`;
                return (
                  <span
                    key={d.dateKey}
                    className="heat-cell relative block h-[15px] rounded-[5px] sm:h-[18px]"
                    style={{
                      background,
                      boxShadow: isToday ? "0 0 0 1.5px var(--ink)" : "inset 0 0 0 1px var(--chip-border)",
                      "--i": wi * 7 + di,
                    } as React.CSSProperties}
                    title={title}
                    aria-label={title}
                    role="img"
                  >
                    {d.hasPhoto && (
                      <span className="absolute right-[2px] top-[2px] h-[4px] w-[4px] rounded-full" style={{ background: "var(--accent)", boxShadow: "0 0 0 1px rgba(255,255,255,0.35)" }} />
                    )}
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[0.72rem]" style={{ color: "var(--muted)" }}>
        <span>
          <strong style={{ color: "var(--ink)" }}>{fullDays}</strong> full routine day{fullDays === 1 ? "" : "s"} · <strong style={{ color: "var(--ink)" }}>{photoCount}</strong> check-in{photoCount === 1 ? "" : "s"} in 12 weeks
        </span>
        <span className="inline-flex items-center gap-1.5">
          Less
          <span className="h-[11px] w-[11px] rounded-[3px]" style={{ background: "var(--track)" }} />
          <span className="h-[11px] w-[11px] rounded-[3px]" style={{ background: "color-mix(in srgb, var(--mint) 40%, transparent)" }} />
          <span className="h-[11px] w-[11px] rounded-[3px]" style={{ background: "color-mix(in srgb, var(--mint) 75%, transparent)" }} />
          <span className="h-[11px] w-[11px] rounded-[3px]" style={{ background: "var(--mint)" }} />
          More
        </span>
      </div>
      <div className="faint mt-1.5 flex items-center gap-1.5 text-[0.72rem]">
        <span className="inline-block h-[5px] w-[5px] rounded-full" style={{ background: "var(--accent)" }} /> dot = check-in logged that day
      </div>
    </div>
  );
}
