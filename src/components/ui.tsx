"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Check,
  CircleAlert,
  CircleCheck,
  Info,
  LoaderCircle,
  Sparkles,
  TriangleAlert,
  X,
} from "lucide-react";
import { useApp } from "./AppProvider";
import { scoreColor } from "@/lib/ingredients";
import type { ConcernKey } from "@/lib/types";

export function Aurora() {
  return (
    <div className="aurora" aria-hidden="true">
      <div className="aurora__blob aurora__blob--1" />
      <div className="aurora__blob aurora__blob--2" />
      <div className="aurora__blob aurora__blob--3" />
      <div className="aurora__blob aurora__blob--4" />
      <div className="aurora__veil" />
      <div className="aurora__grain" />
    </div>
  );
}

export function LogoMark({ size = 40, className = "" }: { size?: number; className?: string }) {
  const id = useId().replace(/[:]/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`lg-${id}`} x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
          <stop stopColor="#E0ACB6" />
          <stop offset="0.5" stopColor="#A8465F" />
          <stop offset="1" stopColor="#6E2439" />
        </linearGradient>
        <linearGradient id={`lg2-${id}`} x1="12" y1="10" x2="30" y2="28" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fff" stopOpacity="0.62" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`sh-${id}`} cx="0.25" cy="0.85" r="0.5">
          <stop stopColor="#4A1124" stopOpacity="0.38" />
          <stop offset="1" stopColor="#4A1124" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path
        d="M24 3.5C35.5 3.5 44.5 11.5 44.5 23.5C44.5 35.5 35.5 44.5 23.5 44.5C11.5 44.5 3.5 36 3.5 24C3.5 12 12.5 3.5 24 3.5Z"
        fill={`url(#lg-${id})`}
      />
      <path
        d="M24 3.5C35.5 3.5 44.5 11.5 44.5 23.5C44.5 35.5 35.5 44.5 23.5 44.5C11.5 44.5 3.5 36 3.5 24C3.5 12 12.5 3.5 24 3.5Z"
        fill={`url(#sh-${id})`}
      />
      <ellipse cx="19" cy="15" rx="12" ry="8" fill={`url(#lg2-${id})`} transform="rotate(-28 19 15)" />
      <circle cx="17.2" cy="21.5" r="2.4" fill="#2B0E16" />
      <circle cx="30.6" cy="20.6" r="2.4" fill="#2B0E16" />
      <circle cx="17.9" cy="20.8" r="0.75" fill="#fff" />
      <circle cx="31.3" cy="19.9" r="0.75" fill="#fff" />
      <path d="M17 28.2C20.2 32.4 28.6 32.6 32 27.6" stroke="#2B0E16" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      <circle cx="34" cy="26.5" r="2.2" fill="#fff" opacity="0.32" />
    </svg>
  );
}

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <span className="brand-lockup">
      <LogoMark size={38} />
      {!compact && (
        <span>
          <span className="brand-name">cheeky</span>
          <span className="brand-tag">Skincare, clearly free</span>
        </span>
      )}
    </span>
  );
}

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useApp();
  return (
    <button
      type="button"
      className="eclipse"
      aria-label={resolvedTheme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      title={resolvedTheme === "dark" ? "Lights on" : "Lights off"}
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <span className="eclipse__sun" />
      <span className="eclipse__moon" />
    </button>
  );
}

export function Spinner({ size = 18, className = "" }: { size?: number; className?: string }) {
  return <LoaderCircle size={size} className={`animate-spin ${className}`} aria-hidden="true" />;
}

export function Sheet({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  maxWidth = 560,
  labelledBy,
}: {
  open: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: number;
  labelledBy?: string;
}) {
  const [mounted, setMounted] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const t = window.setTimeout(() => {
      const focusable = panelRef.current?.querySelector<HTMLElement>(
        "input:not([type=hidden]), textarea, select, button:not([data-sheet-close])",
      );
      focusable?.focus({ preventScroll: true });
    }, 60);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(t);
    };
  }, [open, onClose]);

  if (!mounted || !open) return null;
  return createPortal(
    <div
      className="sheet-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="presentation"
    >
      <div
        ref={panelRef}
        className="sheet-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? labelledBy || titleId : undefined}
        style={{ maxWidth }}
      >
        <div className="sheet-grip" />
        {(title || subtitle) && (
          <div className="mb-4 flex items-start justify-between gap-3">
            <div className="min-w-0">
              {title && (
                <h2 id={labelledBy || titleId} className="font-display text-2xl font-semibold tracking-tight">
                  {title}
                </h2>
              )}
              {subtitle && <p className="muted mt-1 text-sm leading-relaxed">{subtitle}</p>}
            </div>
            <button
              type="button"
              className="btn btn-icon btn-ghost btn-sm"
              onClick={onClose}
              aria-label="Close"
              data-sheet-close
            >
              <X size={19} />
            </button>
          </div>
        )}
        {children}
        {footer && <div className="mt-5 flex flex-wrap items-center justify-end gap-2">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

export function Toasts() {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;
  return (
    <div className="toast-stack" aria-live="polite" aria-atomic="false">
      {toasts.map((t) => (
        <div key={t.id} className="toast" data-tone={t.tone} role="status">
          <span className="mt-0.5 flex-none" style={{ color: t.tone === "error" ? "var(--danger)" : t.tone === "success" ? "var(--mint)" : t.tone === "warn" ? "var(--lemon)" : "var(--accent)" }}>
            {t.tone === "success" ? <CircleCheck size={17} /> : t.tone === "error" ? <CircleAlert size={17} /> : t.tone === "warn" ? <TriangleAlert size={17} /> : <Info size={17} />}
          </span>
          <span className="flex-1">{t.message}</span>
          <button type="button" className="-mr-1 -mt-1 flex-none rounded-full p-1 opacity-60 hover:opacity-100" onClick={() => dismissToast(t.id)} aria-label="Dismiss notification">
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}

const CONFETTI_COLORS = ["var(--accent)", "var(--peach)", "var(--lemon)", "var(--mint)", "var(--violet)", "var(--sky)"];

export function Confetti({ fire }: { fire: number }) {
  const [pieces, setPieces] = useState<{ id: number; dx: string; dy: string; rot: string; color: string; delay: string; left: string; round: boolean }[]>([]);
  useEffect(() => {
    if (!fire) return;
    const next = Array.from({ length: 26 }, (_, i) => ({
      id: fire * 100 + i,
      dx: `${Math.round((Math.random() - 0.5) * 360)}px`,
      dy: `${Math.round(-80 - Math.random() * 180)}px`,
      rot: `${Math.round((Math.random() - 0.5) * 720)}deg`,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      delay: `${Math.round(Math.random() * 120)}ms`,
      left: `${20 + Math.random() * 60}%`,
      round: i % 3 === 0,
    }));
    setPieces(next);
    const t = window.setTimeout(() => setPieces([]), 1900);
    return () => window.clearTimeout(t);
  }, [fire]);
  if (pieces.length === 0) return null;
  return (
    <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden" aria-hidden="true">
      {pieces.map((p) => (
        <span
          key={p.id}
          className="confetti-piece"
          style={{
            left: p.left,
            top: "55%",
            background: p.color,
            borderRadius: p.round ? "50%" : "2px",
            animationDelay: p.delay,
            "--dx": p.dx,
            "--dy": p.dy,
            "--rot": p.rot,
          } as React.CSSProperties}
        />
      ))}
    </div>
  );
}

export function ScoreRing({
  value,
  size = 112,
  stroke = 9,
  label,
  sublabel,
  color,
  trackOpacity = 1,
}: {
  value: number;
  size?: number;
  stroke?: number;
  label?: string;
  sublabel?: string;
  color?: string;
  trackOpacity?: number;
}) {
  const id = useId().replace(/[:]/g, "");
  const r = 52;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, value));
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const t = window.setTimeout(() => setShown(clamped), 80);
    return () => window.clearTimeout(t);
  }, [clamped]);
  const col = color || scoreColor(value);
  return (
    <div className="relative inline-grid place-items-center flex-none" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 120 120" className="-rotate-90" aria-hidden="true">
        <defs>
          <linearGradient id={`ring-${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor={col} />
            <stop offset="1" stopColor={col} stopOpacity="0.55" />
          </linearGradient>
        </defs>
        <circle cx="60" cy="60" r={r} fill="none" stroke="var(--track)" strokeWidth={stroke} opacity={trackOpacity} />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke={`url(#ring-${id})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (shown / 100) * c}
          style={{ transition: "stroke-dashoffset 1.1s cubic-bezier(0.2, 0.8, 0.2, 1)" }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center leading-none">
        <div>
          <div className="font-display tnum font-semibold" style={{ fontSize: size * 0.3 }}>
            {Math.round(value)}
          </div>
          {label && (
            <div className="mt-0.5 font-semibold uppercase tracking-[0.12em]" style={{ fontSize: Math.max(8, size * 0.075), color: "var(--muted)" }}>
              {label}
            </div>
          )}
          {sublabel && <div className="faint mt-0.5 text-[10px]">{sublabel}</div>}
        </div>
      </div>
    </div>
  );
}

export function ScoreBar({
  label,
  value,
  color,
  hint,
  compact = false,
}: {
  label: string;
  value: number;
  color?: string;
  hint?: string;
  compact?: boolean;
}) {
  const col = color || scoreColor(value);
  return (
    <div title={hint}>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <span className="text-[0.82rem] font-semibold" style={{ color: "var(--ink-soft)" }}>
          {label}
        </span>
        <span className="font-display tnum text-[0.95rem] font-semibold" style={{ color: col }}>
          {value}
        </span>
      </div>
      <div className="meter">
        <span style={{ width: `${Math.max(3, Math.min(100, value))}%`, background: `linear-gradient(90deg, color-mix(in srgb, ${col} 70%, transparent), ${col})` }} />
      </div>
      {!compact && hint && <p className="faint mt-1.5 text-[0.72rem] leading-snug">{hint}</p>}
    </div>
  );
}

export function scoreWord(score: number): string {
  if (score >= 82) return "Glowing";
  if (score >= 68) return "Looking good";
  if (score >= 54) return "Getting there";
  if (score >= 40) return "Needs a little love";
  return "Brace yourself";
}

export function concernText(key: ConcernKey, v: number): string {
  const high = v >= 68;
  switch (key) {
    case "glow":
      return high ? "bright and rested" : "a little flat";
    case "redness":
      return high ? "calm and even" : "flushed";
    case "pigmentation":
      return high ? "even-toned" : "some dark patches";
    case "texture":
      return high ? "smooth" : "a little textured";
    case "pores":
      return high ? "refined" : "visible in the centre";
    case "breakouts":
      return high ? "clear" : "a few red spots";
  }
}

export function TonePill({ tone, children }: { tone: "good" | "ok" | "watch" | "caution" | "info" | "neutral"; children: React.ReactNode }) {
  const colors: Record<string, { bg: string; fg: string }> = {
    good: { bg: "color-mix(in srgb, var(--mint) 20%, transparent)", fg: "var(--mint-deep)" },
    ok: { bg: "color-mix(in srgb, var(--lemon) 24%, transparent)", fg: "var(--warn)" },
    watch: { bg: "color-mix(in srgb, var(--peach) 24%, transparent)", fg: "var(--warn)" },
    caution: { bg: "color-mix(in srgb, var(--danger) 18%, transparent)", fg: "var(--danger)" },
    info: { bg: "color-mix(in srgb, var(--violet) 20%, transparent)", fg: "var(--ink-soft)" },
    neutral: { bg: "var(--chip)", fg: "var(--muted)" },
  };
  const c = colors[tone] || colors.neutral;
  return (
    <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[0.7rem] font-bold leading-none" style={{ background: c.bg, color: c.fg }}>
      {tone === "good" ? <Check size={12} strokeWidth={3} /> : tone === "caution" ? <TriangleAlert size={12} /> : null}
      {children}
    </span>
  );
}

export function EmptyState({
  icon,
  title,
  body,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-4 py-9 text-center">
      <div
        className="mb-3.5 grid h-14 w-14 place-items-center rounded-2xl"
        style={{
          background: "linear-gradient(140deg, color-mix(in srgb, var(--accent) 12%, transparent), color-mix(in srgb, var(--ink) 3%, transparent))",
          border: "1px solid var(--glass-border)",
          color: "var(--ink)",
        }}
      >
        {icon}
      </div>
      <h3 className="font-display text-xl font-semibold">{title}</h3>
      <p className="muted mt-1.5 max-w-sm text-sm leading-relaxed">{body}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Skeleton({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return <div className={`skeleton ${className}`} style={style} />;
}

export function SectionTitle({
  title,
  sub,
  action,
  className = "",
}: {
  title: React.ReactNode;
  sub?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`mb-3 flex items-end justify-between gap-3 ${className}`}>
      <div>
        <h2 className="font-display text-[1.35rem] font-semibold tracking-tight">{title}</h2>
        {sub && <p className="muted mt-0.5 text-[0.82rem] leading-snug">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function Stat({
  label,
  value,
  sub,
  icon,
  accent,
}: {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  icon?: React.ReactNode;
  accent?: string;
}) {
  return (
    <div className="glass-flat px-4 py-3.5">
      <div className="flex items-center gap-2" style={{ color: accent || "var(--muted)" }}>
        {icon}
        <span className="text-[0.68rem] font-bold uppercase tracking-[0.13em]">{label}</span>
      </div>
      <div className="font-display tnum mt-1.5 text-[1.7rem] font-semibold leading-none">{value}</div>
      {sub && <div className="muted mt-1.5 text-[0.76rem] leading-snug">{sub}</div>}
    </div>
  );
}

export function PeelSticker({ children = "Still free. Always." }: { children?: React.ReactNode }) {
  const [peeled, setPeeled] = useState(false);
  return (
    <span className="peel-wrap">
      <button
        type="button"
        className="peel"
        data-peeled={peeled}
        onClick={() => setPeeled((p) => !p)}
        aria-pressed={peeled}
        aria-label={peeled ? "Peel the sticker back" : "Peel the sticker"}
      >
        <Sparkles size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
        {children}
      </button>
      <span className="peel-reveal" aria-hidden={!peeled}>
        {peeled ? "No card needed." : ""}
      </span>
    </span>
  );
}

export function Divider({ className = "" }: { className?: string }) {
  return <div className={`hairline my-4 ${className}`} />;
}

export function InlineError({ children }: { children: React.ReactNode }) {
  if (!children) return null;
  return (
    <div
      className="flex items-start gap-2 rounded-2xl px-3.5 py-3 text-[0.82rem] leading-relaxed"
      role="alert"
      style={{ background: "color-mix(in srgb, var(--danger) 12%, transparent)", border: "1px solid color-mix(in srgb, var(--danger) 30%, transparent)" }}
    >
      <CircleAlert size={16} className="mt-0.5 flex-none" style={{ color: "var(--danger)" }} />
      <span>{children}</span>
    </div>
  );
}

export function Notice({
  children,
  tone = "info",
}: {
  children: React.ReactNode;
  tone?: "info" | "tip" | "warn" | "good";
}) {
  const color = tone === "warn" ? "var(--lemon)" : tone === "tip" ? "var(--sky)" : tone === "good" ? "var(--mint)" : "var(--violet)";
  return (
    <div
      className="flex items-start gap-2.5 rounded-2xl px-3.5 py-3 text-[0.82rem] leading-relaxed"
      style={{ background: `color-mix(in srgb, ${color} 10%, transparent)`, border: `1px solid color-mix(in srgb, ${color} 26%, transparent)` }}
    >
      <span className="mt-0.5 flex-none" style={{ color }}>
        {tone === "warn" ? <TriangleAlert size={16} /> : tone === "good" ? <CircleCheck size={16} /> : <Info size={16} />}
      </span>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

/** Tiny deterministic sparkline for score trends. */
export function Sparkline({ values, width = 120, height = 34, color = "var(--mint)" }: { values: number[]; width?: number; height?: number; color?: string }) {
  const path = useMemo(() => {
    if (values.length === 0) return "";
    const min = Math.min(...values) - 4;
    const max = Math.max(...values) + 4;
    const span = Math.max(1, max - min);
    const pts = values.map((v, i) => {
      const x = values.length === 1 ? width / 2 : (i / (values.length - 1)) * (width - 4) + 2;
      const y = height - 3 - ((v - min) / span) * (height - 6);
      return [x, y] as const;
    });
    return pts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  }, [values, width, height]);
  if (!path) return null;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <path d={path} fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ScrollHint({ children }: { children: React.ReactNode }) {
  return (
    <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">{children}</div>
  );
}
