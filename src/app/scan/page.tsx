"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  ImagePlus,
  Info,
  Lock,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
  WandSparkles,
} from "lucide-react";
import { useApp, makeId } from "@/components/AppProvider";
import { Confetti, InlineError, Notice, ScoreBar, ScoreRing, Skeleton } from "@/components/ui";
import { analyzeImageBlob } from "@/lib/analysis";
import { compressImage, makeThumbnail } from "@/lib/image";
import { todayKey } from "@/lib/format";
import { CONCERNS, type PhotoEntry } from "@/lib/types";

type Phase = "idle" | "preview" | "analyzing" | "result";

const STEPS_TEXT = [
  "Shrinking your photo on-device…",
  "Checking lighting and skin coverage…",
  "Reading tone, texture and redness…",
  "Writing your visual estimate…",
];

const LIGHT_LABEL: Record<string, string> = {
  good: "Good lighting",
  dim: "A bit dim",
  bright: "A bit bright",
  uneven: "Uneven lighting",
};

const MAX_BYTES = 25 * 1024 * 1024;

export default function ScanPage() {
  const { ready, addPhoto, removePhoto, photos, toast } = useApp();
  const [phase, setPhase] = useState<Phase>("idle");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PhotoEntry | null>(null);
  const [stepIdx, setStepIdx] = useState(0);
  const [fire, setFire] = useState(0);
  const [dragging, setDragging] = useState(false);
  const cameraRef = useRef<HTMLInputElement>(null);
  const uploadRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    if (phase !== "analyzing") return;
    setStepIdx(0);
    const t = window.setInterval(() => {
      setStepIdx((i) => Math.min(STEPS_TEXT.length - 1, i + 1));
    }, 700);
    return () => window.clearInterval(t);
  }, [phase]);

  const reset = useCallback(() => {
    setPhase("idle");
    setFile(null);
    setPreviewUrl(null);
    setNote("");
    setError(null);
    setResult(null);
    if (cameraRef.current) cameraRef.current.value = "";
    if (uploadRef.current) uploadRef.current.value = "";
  }, []);

  const pickFile = useCallback((f: File | null | undefined) => {
    setError(null);
    if (!f) return;
    if (!f.type.startsWith("image/") && !/\.(jpe?g|png|webp|heic|heif)$/i.test(f.name)) {
      setError("That file doesn't look like a photo. A JPEG, PNG or WebP works best.");
      return;
    }
    if (f.size > MAX_BYTES) {
      setError("That photo is over 25 MB. Try a smaller one — or let your camera app resize it first.");
      return;
    }
    setFile(f);
    setPhase("preview");
    setPreviewUrl((old) => {
      if (old) URL.revokeObjectURL(old);
      return URL.createObjectURL(f);
    });
  }, []);

  const analyze = useCallback(async () => {
    if (!file) return;
    setError(null);
    setPhase("analyzing");
    try {
      // Let the progress copy paint before the CPU-heavy bits.
      await new Promise((r) => setTimeout(r, 60));
      const compressed = await compressImage(file, 1280, 0.82);
      const analysis = await analyzeImageBlob(compressed.blob);
      const thumb = await makeThumbnail(compressed.blob, 256, 0.72);
      const now = Date.now();
      const entry: PhotoEntry = {
        id: makeId("photo"),
        createdAt: now,
        dateKey: todayKey(new Date(now)),
        thumb,
        width: compressed.width,
        height: compressed.height,
        scores: analysis.scores,
        overall: analysis.overall,
        analysis: analysis.analysis,
        note: note.trim() || undefined,
        updatedAt: now,
      };
      await addPhoto(entry, compressed.blob);
      setResult(entry);
      // Let the last progress message sit for a beat so the transition feels intentional.
      await new Promise((r) => setTimeout(r, 350));
      setPhase("result");
      setFire((x) => x + 1);
      toast("Check-in saved on this device. Your data is yours.", "success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "We couldn't read that photo. Try another one.");
      setPhase("preview");
    }
  }, [file, note, addPhoto, toast]);

  const onDeleteResult = async () => {
    if (!result) return;
    await removePhoto(result.id);
    toast("Check-in deleted from this device.", "default");
    reset();
  };

  if (!ready) {
    return (
      <div className="pb-6" aria-busy="true">
        <div className="page-head space-y-3">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-11 w-64" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>
        <Skeleton className="h-[420px] w-full !rounded-[28px]" />
      </div>
    );
  }

  return (
    <div className="pb-6">
      <div className="page-head">
        <p className="kicker">Skin check-in</p>
        <h1 className="page-title mt-1.5">
          Let&apos;s take a <span className="gradient-text">look.</span>
        </h1>
        <p className="page-sub">
          A quick photo gives you a visual baseline for glow, calm, evenness, texture, pores and spots. Analysed right here on your device — nothing is uploaded, unless you later choose to sync.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {/* Hidden inputs */}
          <input
            ref={cameraRef}
            type="file"
            accept="image/*"
            capture="user"
            className="sr-only"
            aria-label="Take a photo with your camera"
            onChange={(e) => pickFile(e.target.files?.[0])}
          />
          <input
            ref={uploadRef}
            type="file"
            accept="image/*"
            className="sr-only"
            aria-label="Choose a photo from your device"
            onChange={(e) => pickFile(e.target.files?.[0])}
          />

          {phase === "idle" && (
            <section data-reveal className="glass card-pad rise">
              <div
                className="relative flex flex-col items-center justify-center overflow-hidden rounded-[24px] px-5 py-10 text-center transition-all sm:py-14"
                style={{
                  border: `2px dashed ${dragging ? "var(--accent)" : "var(--glass-border)"}`,
                  background: dragging ? "color-mix(in srgb, var(--accent) 10%, transparent)" : "var(--glass-soft)",
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  pickFile(e.dataTransfer.files?.[0]);
                }}
              >
                <div className="pointer-events-none absolute -top-16 left-1/2 h-48 w-72 -translate-x-1/2 rounded-full opacity-60" style={{ background: "radial-gradient(ellipse, color-mix(in srgb, var(--accent) 16%, transparent), transparent 70%)" }} />
                <div className="relative w-full max-w-[260px]">
                  <div
                    className="scan-orb relative mx-auto mb-5 grid h-28 w-28 place-items-center rounded-full"
                    style={{
                      background: "linear-gradient(145deg, color-mix(in srgb, var(--accent) 14%, transparent), color-mix(in srgb, var(--ink) 3%, transparent))",
                      border: "1px solid var(--glass-border)",
                      boxShadow: "inset 0 1px 0 color-mix(in srgb, white 22%, transparent)",
                    }}
                  >
                    <ScanFaceGraphic />
                    <span className="scan-corner tl !left-2 !top-2 !h-4 !w-4" />
                    <span className="scan-corner tr !right-2 !top-2 !h-4 !w-4" />
                    <span className="scan-corner bl !bottom-2 !left-2 !h-4 !w-4" />
                    <span className="scan-corner br !bottom-2 !right-2 !h-4 !w-4" />
                  </div>
                </div>
                <h2 className="font-display text-[1.5rem] font-semibold">Drop a face pic here</h2>
                <p className="muted mt-1.5 max-w-sm text-[0.9rem] leading-relaxed">
                  Or use the buttons below. Front-facing, no filter, decent light — that&apos;s the whole brief.
                </p>
                <div className="mt-5 flex w-full flex-col justify-center gap-2 sm:flex-row">
                  <button type="button" className="btn btn-primary btn-lg" onClick={() => cameraRef.current?.click()}>
                    <Camera size={19} /> Take a photo
                  </button>
                  <button type="button" className="btn btn-lg" onClick={() => uploadRef.current?.click()}>
                    <ImagePlus size={19} /> Choose from device
                  </button>
                </div>
                <p className="faint mt-4 inline-flex items-center gap-1.5 text-[0.78rem]">
                  <Lock size={12} /> On-device analysis. No upload. Free forever.
                </p>
              </div>
              {error && (
                <div className="mt-3">
                  <InlineError>{error}</InlineError>
                </div>
              )}
              {photos.length > 0 && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl px-3.5 py-3" style={{ background: "var(--chip)" }}>
                  <p className="text-[0.84rem]">
                    You already have <strong>{photos.length}</strong> check-in{photos.length === 1 ? "" : "s"}. Another one adds to your timeline.
                  </p>
                  <Link href="/progress" className="btn btn-ghost btn-sm">
                    View timeline <ArrowRight size={14} />
                  </Link>
                </div>
              )}
            </section>
          )}

          {phase === "preview" && previewUrl && (
            <section data-reveal className="glass card-pad rise">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div>
                  <p className="kicker">Step 2 of 2</p>
                  <h2 className="font-display mt-1 text-[1.5rem] font-semibold">Looking good. Ready when you are.</h2>
                </div>
                <button type="button" className="btn btn-ghost btn-sm" onClick={reset}>
                  <ArrowLeft size={15} /> Retake
                </button>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                <div className="scan-frame aspect-[4/5] sm:aspect-square">
                  <img src={previewUrl} alt="Your selected check-in photo preview" />
                  <span className="scan-corner tl" />
                  <span className="scan-corner tr" />
                  <span className="scan-corner bl" />
                  <span className="scan-corner br" />
                </div>
                <div className="flex flex-col">
                  <div className="space-y-2">
                    {[
                      "Face centred and filling most of the frame",
                      "Natural light, no harsh shadows",
                      "Bare skin, no makeup or filters",
                    ].map((tip) => (
                      <div key={tip} className="flex items-start gap-2 text-[0.84rem] leading-snug">
                        <span className="mt-0.5 grid h-4 w-4 flex-none place-items-center rounded-full" style={{ background: "color-mix(in srgb, var(--mint) 24%, transparent)", color: "var(--mint-deep)" }}>
                          <Check size={10} strokeWidth={3.2} />
                        </span>
                        {tip}
                      </div>
                    ))}
                  </div>
                  <label className="label mt-4" htmlFor="scan-note">
                    Anything worth remembering? <span className="font-normal">(optional)</span>
                  </label>
                  <textarea
                    id="scan-note"
                    className="textarea !min-h-[84px] flex-1 text-[0.84rem]"
                    placeholder="New serum? Bad sleep? Hormonal week? Skin says thank you for the context."
                    value={note}
                    maxLength={280}
                    onChange={(e) => setNote(e.target.value)}
                  />
                  {error && (
                    <div className="mt-3">
                      <InlineError>{error}</InlineError>
                    </div>
                  )}
                  <button type="button" className="btn btn-primary btn-lg mt-4 w-full" onClick={analyze}>
                    <WandSparkles size={18} /> Analyse on-device
                  </button>
                  <p className="faint mt-2 text-center text-[0.72rem]">Takes a couple of seconds. Nothing leaves your phone or laptop.</p>
                </div>
              </div>
            </section>
          )}

          {phase === "analyzing" && (
            <section data-reveal className="glass card-pad rise" aria-live="polite" aria-busy="true">
              <div className="flex flex-col items-center px-2 py-8 text-center">
                <div className="relative h-32 w-32">
                  <div className="absolute inset-0 rounded-full opacity-70 pulse-soft" style={{ background: "conic-gradient(from 0deg, var(--accent), color-mix(in srgb, var(--accent) 18%, transparent), var(--accent))", filter: "blur(14px)" }} />
                  <div className="absolute inset-3 grid place-items-center rounded-full" style={{ background: "var(--glass-strong)", border: "1px solid var(--glass-border)" }}>
                    <Sparkles size={40} className="spin-slow" style={{ color: "var(--accent)" }} />
                  </div>
                </div>
                <h2 className="font-display mt-6 text-[1.5rem] font-semibold">Doing the skincare math…</h2>
                <div className="mt-5 w-full max-w-xs space-y-2.5">
                  {STEPS_TEXT.map((s, i) => (
                    <div key={s} className="flex items-center gap-2.5 text-left text-[0.84rem]" style={{ opacity: i <= stepIdx ? 1 : 0.38 }}>
                      <span
                        className="grid h-5 w-5 flex-none place-items-center rounded-full"
                        style={{
                          background: i < stepIdx ? "var(--mint)" : i === stepIdx ? "var(--accent)" : "var(--track)",
                          color: i < stepIdx ? "var(--bg)" : i === stepIdx ? "var(--accent-ink)" : "var(--faint)",
                        }}
                      >
                        {i < stepIdx ? <Check size={12} strokeWidth={3.2} /> : i === stepIdx ? <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--accent-ink)" }} /> : null}
                      </span>
                      {s}
                    </div>
                  ))}
                </div>
                <div className="meter mt-6 w-full max-w-xs">
                  <span style={{ width: `${((stepIdx + 1) / STEPS_TEXT.length) * 100}%`, background: "var(--accent)" }} />
                </div>
              </div>
            </section>
          )}

          {phase === "result" && result && (
            <section data-reveal className="glass card-pad relative overflow-hidden rise">
              <Confetti fire={fire} />
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="kicker">Check-in saved</p>
                  <h2 className="font-display mt-1 text-[1.6rem] font-semibold">
                    Here&apos;s what the <span className="gradient-text">photo suggests.</span>
                  </h2>
                  <p className="muted mt-1 text-[0.84rem]">
                    {new Date(result.createdAt).toLocaleString(undefined, { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
              </div>

              <div className="mt-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-[1.08rem] font-semibold">Six visual indicators</h3>
                  <span className="faint text-[0.76rem]">Relative signals — higher means calmer, clearer or more even in this photo</span>
                </div>
                <div className="mt-4 grid grid-cols-1 gap-x-7 gap-y-4 sm:grid-cols-2">
                  {CONCERNS.map((c) => (
                    <ScoreBar key={c.key} label={c.label} value={result.scores[c.key]} color={c.color} hint={c.hint} />
                  ))}
                </div>
              </div>

              <div className="glass-flat mt-5 flex flex-wrap items-center gap-4 px-4 py-3.5">
                <ScoreRing value={result.overall} size={84} stroke={8} label="overall" />
                <div className="min-w-0 flex-1 basis-60">
                  <p className="kicker">Overall visual estimate</p>
                  <p className="mt-1 text-[0.84rem] font-semibold">A summary of the six indicators above — not a skin-health score.</p>
                  <p className="muted mt-1 text-[0.78rem] leading-snug">
                    Confidence describes photo quality — lighting, evenness and how much skin is in frame — not how good your skin is.
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <span className="chip">
                      <Sun size={12} /> {LIGHT_LABEL[result.analysis.lighting]}
                    </span>
                    <span className="chip">Confidence {Math.round(result.analysis.confidence * 100)}%</span>
                    <span className="chip">
                      {result.analysis.skinCoverage >= 0.25 ? `${Math.round(result.analysis.skinCoverage * 100)}% skin in frame` : "Little skin in the centre"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-5 space-y-2">
                {result.analysis.notes.map((n, i) => (
                  <div key={i} className="flex items-start gap-2.5 text-[0.84rem] leading-relaxed">
                    <span className="mt-[7px] h-1.5 w-1.5 flex-none rounded-full" style={{ background: "var(--accent)" }} />
                    <span>{n}</span>
                  </div>
                ))}
              </div>

              {result.note && (
                <div className="glass-flat mt-4 px-3.5 py-3 text-[0.84rem]">
                  <span className="kicker">Your note</span>
                  <p className="mt-1">{result.note}</p>
                </div>
              )}

              <div className="mt-3">
                <Notice tone="info">
                  These are camera-based visual estimates — light, angle and camera processing all move the numbers. Compare photos taken in similar conditions over weeks, not one-off scores. Not a diagnosis.
                </Notice>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Link href="/" className="btn btn-primary">
                  Done — back to Today <ArrowRight size={16} />
                </Link>
                <Link href="/progress" className="btn">
                  See my timeline
                </Link>
                <button type="button" className="btn btn-ghost" onClick={reset}>
                  <RefreshCw size={15} /> Log another
                </button>
                <button type="button" className="btn btn-ghost btn-danger ml-auto" onClick={onDeleteResult}>
                  <Trash2 size={15} /> Delete
                </button>
              </div>
            </section>
          )}
        </div>

        {/* Side tips */}
        <aside className="space-y-4 lg:col-span-4">
          <section data-reveal className="glass card-pad rise rise-1">
            <p className="kicker">The 20-second brief</p>
            <h2 className="font-display mt-1.5 text-[1.3rem] font-semibold">How to get a useful read</h2>
            <ul className="mt-3 space-y-3 text-[0.84rem] leading-relaxed">
              <li className="flex gap-3">
                <span className="grid h-8 w-8 flex-none place-items-center rounded-xl" style={{ background: "color-mix(in srgb, var(--lemon) 22%, transparent)", color: "var(--warn)" }}>
                  <Sun size={16} />
                </span>
                <span>
                  <strong>Face a window.</strong> Soft, even daylight beats a ring light and definitely beats the bathroom bulb of doom.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="grid h-8 w-8 flex-none place-items-center rounded-xl" style={{ background: "color-mix(in srgb, var(--accent) 20%, transparent)", color: "var(--accent-deep)" }}>
                  <Camera size={16} />
                </span>
                <span>
                  <strong>Same angle, same distance.</strong> Consistency is what makes before/after honest. Hold phone at eye level, arm&apos;s length.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="grid h-8 w-8 flex-none place-items-center rounded-xl" style={{ background: "color-mix(in srgb, var(--mint) 22%, transparent)", color: "var(--mint-deep)" }}>
                  <ShieldCheck size={16} />
                </span>
                <span>
                  <strong>Bare skin, clean lens.</strong> No makeup or filters for check-ins. Wipe your front camera — seriously, it makes a difference.
                </span>
              </li>
            </ul>
          </section>

          <section data-reveal className="glass-tint p-5 rise rise-2">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-2xl" style={{ background: "var(--chip)" }}>
                <Lock size={17} />
              </span>
              <div>
                <h3 className="font-display text-[1.05rem] font-semibold leading-tight">What happens to your photo?</h3>
                <p className="faint text-[0.72rem]">The short, honest version</p>
              </div>
            </div>
            <p className="muted mt-3 text-[0.84rem] leading-relaxed">
              It&apos;s resized to max 1280px, compressed to JPEG, and saved in this browser&apos;s IndexedDB. The analysis runs in a local canvas — no API call, no face-recognition service, no upload.
            </p>
            <p className="muted mt-2 text-[0.84rem] leading-relaxed">
              You can delete it any time from Progress. If you never enable sync, it never leaves your device. Full details on the{" "}
              <Link href="/privacy" className="inline-link font-semibold underline decoration-dotted underline-offset-2" style={{ color: "var(--ink)" }}>
                privacy page
              </Link>
              .
            </p>
          </section>

          <div className="glass-flat flex items-start gap-2.5 px-4 py-3 text-[0.78rem] leading-relaxed" style={{ color: "var(--muted)" }}>
            <Info size={15} className="mt-0.5 flex-none" style={{ color: "var(--violet)" }} />
            <span>
              No AI model can diagnose from a selfie — including this one. Think of Cheeky as a consistent magnifying glass for your own progress.
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}

function ScanFaceGraphic() {
  return (
    <svg width="62" height="62" viewBox="0 0 62 62" fill="none" aria-hidden="true">
      <path d="M31 9c12.5 0 21 8.6 21 21.5C52 42.8 43.4 53 31 53S10 42.8 10 30.5C10 17.6 18.5 9 31 9Z" stroke="var(--ink)" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="3 4" />
      <circle cx="23.5" cy="28" r="2.2" fill="var(--ink)" />
      <circle cx="38.5" cy="28" r="2.2" fill="var(--ink)" />
      <path d="M23 38c4.5 4.8 11.5 4.8 16 0" stroke="var(--ink)" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M31 4v5M31 53v5M4 31h5M53 31h5" stroke="var(--accent)" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}
