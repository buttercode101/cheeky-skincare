"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Barcode,
  Camera,
  CameraOff,
  Check,
  ClipboardList,
  FlaskConical,
  ImagePlus,
  Info,
  Keyboard,
  Lock,
  RefreshCw,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Type,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import ManualProductSheet, { type ManualPrefill } from "@/components/ManualProductSheet";
import ProductDetail from "@/components/ProductDetail";
import { InlineError, Notice, ScoreRing, Skeleton, TonePill } from "@/components/ui";
import { analyzeProduct, scoreColor } from "@/lib/ingredients";
import {
  candidateToProduct,
  cleanIngredientsInput,
  looksLikeIngredients,
  lookupBarcodeRemote,
  seedCandidates,
  type CatalogCandidate,
} from "@/lib/products";
import type { Product } from "@/lib/types";

type Tab = "barcode" | "label" | "paste";
type LookupNotice = { tone: "info" | "warn" | "tip"; text: string; prefill?: ManualPrefill };

const BARCODE_FORMATS = ["ean_13", "ean_8", "upc_a", "upc_e", "code_128"];
const MAX_LABEL_BYTES = 20 * 1024 * 1024;

const OCR_STATUS: Record<string, string> = {
  "loading tesseract core": "Warming up the label reader (first time only)…",
  "initializing tesseract": "Getting the reader ready…",
  "loading language traineddata": "Loading the English dictionary…",
  "initializing api": "Almost there…",
  "recognizing text": "Reading the label…",
};

export default function ProductScanPage() {
  const { ready, profile, products, toast } = useApp();
  const [tab, setTab] = useState<Tab>("barcode");

  // Barcode state
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [barcodeInput, setBarcodeInput] = useState("");
  const [lookupBusy, setLookupBusy] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupNotice, setLookupNotice] = useState<LookupNotice | null>(null);
  const [found, setFound] = useState<CatalogCandidate | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const loopTimerRef = useRef<number | null>(null);
  const zxingControlsRef = useRef<{ stop: () => void } | null>(null);
  const lookupBusyRef = useRef(false);

  // Result / manual sheets
  const [selected, setSelected] = useState<Product | null>(null);
  const [manualOpen, setManualOpen] = useState(false);
  const [manualPrefill, setManualPrefill] = useState<ManualPrefill | null>(null);

  // Label OCR state
  const [labelFile, setLabelFile] = useState<File | null>(null);
  const [labelPreview, setLabelPreview] = useState<string | null>(null);
  const [ocrBusy, setOcrBusy] = useState(false);
  const [ocrStatus, setOcrStatus] = useState("");
  const [ocrProgress, setOcrProgress] = useState(0);
  const [ocrError, setOcrError] = useState<string | null>(null);
  const [ocrText, setOcrText] = useState("");
  const labelInputRef = useRef<HTMLInputElement>(null);
  const labelCameraRef = useRef<HTMLInputElement>(null);

  // Paste state
  const [pasteText, setPasteText] = useState("");
  const [pasteError, setPasteError] = useState<string | null>(null);

  const stopCamera = useCallback(() => {
    if (loopTimerRef.current !== null) {
      window.clearTimeout(loopTimerRef.current);
      loopTimerRef.current = null;
    }
    try {
      zxingControlsRef.current?.stop?.();
    } catch {
      /* ignore */
    }
    zxingControlsRef.current = null;
    const stream = streamRef.current;
    streamRef.current = null;
    if (stream) stream.getTracks().forEach((t) => t.stop());
    const video = videoRef.current;
    if (video) {
      try {
        video.pause();
      } catch {
        /* ignore */
      }
      video.srcObject = null;
    }
  }, []);

  // Label preview URL lifecycle
  useEffect(() => {
    return () => {
      if (labelPreview) URL.revokeObjectURL(labelPreview);
    };
  }, [labelPreview]);

  // Stop camera on unmount
  useEffect(() => stopCamera, [stopCamera]);

  const runLookup = useCallback(async (rawCode: string) => {
    const digits = String(rawCode).replace(/\D/g, "");
    setBarcodeInput(digits);
    setLookupError(null);
    setLookupNotice(null);
    setFound(null);
    if (digits.length < 6 || digits.length > 14) {
      setLookupError("That doesn't look like a barcode. Enter the 8–13 digits printed under the barcode.");
      return;
    }
    if (lookupBusyRef.current) return;
    lookupBusyRef.current = true;
    setLookupBusy(true);
    try {
      // Offline starter catalogue first — instant, works with no connection.
      const local = seedCandidates().find((c) => c.code === digits);
      if (local) {
        setFound(local);
        setSelected(candidateToProduct(local, "catalog"));
        return;
      }
      const res = await lookupBarcodeRemote(digits);
      if (res.found && res.candidate) {
        setFound(res.candidate);
        setSelected(candidateToProduct(res.candidate, "lookup"));
      } else if (res.reason === "no_ingredients") {
        const who = [res.brand, res.name].filter(Boolean).join(" ") || "That product";
        setLookupNotice({
          tone: "warn",
          text: `${who} is in Open Beauty Facts, but its ingredient list is missing there. Snap the label or paste the INCI list and we'll do the rest.`,
          prefill: { name: res.name || "", brand: res.brand || "", barcode: digits, source: "manual" },
        });
      } else if (res.error) {
        setLookupError(res.error);
      } else {
        setLookupNotice({
          tone: "info",
          text: `No match for barcode ${digits} in our catalogue or Open Beauty Facts yet. It's an open database — newer or local products often aren't listed. Try the label or paste the ingredients instead.`,
          prefill: { barcode: digits, source: "manual" },
        });
      }
    } finally {
      lookupBusyRef.current = false;
      setLookupBusy(false);
    }
  }, []);

  const handleDetected = useCallback(
    (raw: string) => {
      if (lookupBusyRef.current) return;
      setScanning(false);
      toast("Barcode spotted. Looking it up…", "success");
      void runLookup(raw);
    },
    [runLookup, toast],
  );

  // Camera lifecycle: native BarcodeDetector first, dynamic ZXing fallback.
  useEffect(() => {
    if (!scanning || tab !== "barcode") return;
    let cancelled = false;
    const video = videoRef.current;

    (async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error("Camera access isn't available in this browser or context. Enter the barcode digits below instead.");
        }
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (video) {
          video.srcObject = stream;
          await video.play().catch(() => undefined);
        }

        const BD = (window as unknown as { BarcodeDetector?: any }).BarcodeDetector;
        let native = false;
        if (BD) {
          try {
            const fmts: string[] | undefined = await BD.getSupportedFormats?.();
            native = !Array.isArray(fmts) || fmts.some((f) => BARCODE_FORMATS.includes(f));
          } catch {
            native = false;
          }
        }

        if (native && video) {
          const detector = new BD({ formats: BARCODE_FORMATS });
          const tick = async () => {
            if (cancelled) return;
            try {
              const codes = await detector.detect(video);
              const val = codes?.[0]?.rawValue;
              if (val && String(val).replace(/\D/g, "").length >= 6) {
                handleDetected(String(val));
                return;
              }
            } catch {
              /* transient decode errors are normal mid-frame */
            }
            if (!cancelled) loopTimerRef.current = window.setTimeout(tick, 220);
          };
          loopTimerRef.current = window.setTimeout(tick, 300);
        } else if (video) {
          const mod: any = await import("@zxing/browser");
          if (cancelled) return;
          const reader = new mod.BrowserMultiFormatReader();
          zxingControlsRef.current = await reader.decodeFromVideoElement(video, (result: any) => {
            if (cancelled || !result) return;
            const text = result.getText?.();
            if (text) handleDetected(String(text));
          });
        }
      } catch (err) {
        if (cancelled) return;
        const name = (err as Error)?.name || "";
        let msg = "We couldn't start the camera. Type the barcode digits below instead.";
        if (name === "NotAllowedError" || name === "SecurityError") {
          msg = "Camera permission was blocked. Allow camera access in your browser settings — or type the barcode digits below instead.";
        } else if (name === "NotFoundError" || name === "OverconstrainedError") {
          msg = "We couldn't find a camera on this device. Type the barcode digits below instead.";
        } else if (name === "NotReadableError") {
          msg = "Your camera seems to be busy in another app. Close it and try again — or type the barcode digits below.";
        } else if ((err as Error)?.message) {
          msg = (err as Error).message;
        }
        setScanError(msg);
        setScanning(false);
      }
    })();

    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [scanning, tab, handleDetected, stopCamera]);

  const switchTab = (next: Tab) => {
    if (next === tab) return;
    setScanning(false);
    stopCamera();
    setScanError(null);
    setLookupError(null);
    setTab(next);
  };

  const startCamera = () => {
    setScanError(null);
    setScanning(true);
  };

  const onBarcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setScanning(false);
    void runLookup(barcodeInput);
  };

  // Label OCR ---------------------------------------------------------------
  const pickLabel = (f: File | null | undefined) => {
    setOcrError(null);
    setOcrText("");
    if (!f) return;
    if (!f.type.startsWith("image/") && !/\.(jpe?g|png|webp|heic|heif)$/i.test(f.name)) {
      setOcrError("That doesn't look like a photo. A JPEG or PNG works best.");
      return;
    }
    if (f.size > MAX_LABEL_BYTES) {
      setOcrError("That photo is over 20 MB. Try a smaller one.");
      return;
    }
    setLabelFile(f);
    setLabelPreview((old) => {
      if (old) URL.revokeObjectURL(old);
      return URL.createObjectURL(f);
    });
    setOcrProgress(0);
    setOcrStatus("");
  };

  const runOcr = async () => {
    if (!labelFile || ocrBusy) return;
    setOcrBusy(true);
    setOcrError(null);
    setOcrText("");
    setOcrProgress(0);
    setOcrStatus("Waking up the label reader…");
    type OcrWorker = { recognize: (img: File) => Promise<{ data: { text: string } }>; terminate: () => Promise<unknown> };
    let worker: OcrWorker | null = null;
    try {
      const { createWorker } = await import("tesseract.js");
      const origin = window.location.origin;
      worker = (await createWorker(
        "eng",
        1,
        {
          workerPath: `${origin}/tesseract/worker.min.js`,
          corePath: `${origin}/tesseract/core`,
          langPath: `${origin}/tesseract/lang`,
          logger: (m: { status?: string; progress?: number }) => {
            if (m?.status) setOcrStatus(OCR_STATUS[m.status] || "Working on the label…");
            if (typeof m?.progress === "number") setOcrProgress(Math.max(0, Math.min(1, m.progress)));
          },
        },
        {},
      )) as unknown as OcrWorker;
      const { data } = await worker.recognize(labelFile);
      const cleaned = cleanOcrText(String(data?.text || ""));
      setOcrText(cleaned);
      if (cleaned.length < 12) {
        setOcrError("We couldn't read enough from that photo. Get closer to just the ingredient list, avoid glare, keep text horizontal — or paste the list instead.");
      } else {
        toast("Label read on-device. Give it a quick once-over before analysing.", "success");
      }
    } catch (err) {
      console.error("OCR failed", err);
      setOcrError("The on-device label reader couldn't load or finish. Check your connection for the first load (the engine is ~22 MB and then cached), or paste the INCI list instead.");
    } finally {
      if (worker) {
        try {
          await worker.terminate();
        } catch {
          /* ignore */
        }
      }
      setOcrBusy(false);
    }
  };

  const continueFromOcr = () => {
    setManualPrefill({ ingredients: ocrText, source: "ocr" });
    setManualOpen(true);
  };

  // Paste -------------------------------------------------------------------
  const continueFromPaste = () => {
    const cleaned = cleanIngredientsInput(pasteText);
    if (!looksLikeIngredients(cleaned)) {
      setPasteError("That looks a little short for a full ingredient list. Paste the complete INCI list — it's usually a long comma-separated line.");
      return;
    }
    setPasteError(null);
    setManualPrefill({ ingredients: cleaned, source: "manual" });
    setManualOpen(true);
  };

  const foundAnalysis = found ? analyzeProduct(found.ingredientsText, { skinType: profile.skinType, concerns: profile.concerns }) : null;

  if (!ready) {
    return (
      <div className="pb-6" aria-busy="true">
        <div className="page-head space-y-3">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-11 w-72" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>
        <Skeleton className="h-[520px] w-full !rounded-[28px]" />
      </div>
    );
  }

  return (
    <div className="pb-6">
      <ProductDetail product={selected} onClose={() => setSelected(null)} alreadySaved={!!selected && products.some((p) => p.id === selected.id)} />
      <ManualProductSheet
        open={manualOpen}
        prefill={manualPrefill}
        onClose={() => {
          setManualOpen(false);
          setManualPrefill(null);
        }}
        onAnalyse={(product) => {
          setManualOpen(false);
          setManualPrefill(null);
          setSelected(product);
        }}
      />

      <div className="page-head">
        <Link href="/products" className="btn btn-ghost btn-sm mb-2 -ml-2">
          <ArrowLeft size={15} /> Back to shelf
        </Link>
        <p className="kicker">Product scanner</p>
        <h1 className="page-title mt-1.5">
          Scan it. <span className="gradient-text">Understand it.</span>
        </h1>
        <p className="page-sub">
          Barcode, ingredient label or a copy-paste — three ways in, one honest breakdown out. Camera frames stay on your device; only the digits or text you choose to look up leave it.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <section className="glass card-pad" data-reveal>
            {/* Tabs */}
            <div className="segment mb-4 flex w-full sm:w-auto sm:inline-flex" role="tablist" aria-label="Scan method">
              {(
                [
                  { id: "barcode" as Tab, label: "Barcode", icon: Barcode },
                  { id: "label" as Tab, label: "Label photo", icon: Camera },
                  { id: "paste" as Tab, label: "Paste INCI", icon: Type },
                ]
              ).map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    id={`tab-${t.id}`}
                    aria-selected={tab === t.id}
                    aria-controls={`panel-${t.id}`}
                    data-active={tab === t.id}
                    className="flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap"
                    onClick={() => switchTab(t.id)}
                  >
                    <span className="seg-tab-ico" aria-hidden="true">
                      <Icon size={15} />
                    </span>
                    {t.label}
                  </button>
                );
              })}
            </div>

            {/* ── Barcode panel ─────────────────────────────────────── */}
            {tab === "barcode" && (
              <div role="tabpanel" id="panel-barcode" aria-labelledby="tab-barcode">
                <div className="scan-frame aspect-[4/3] w-full sm:aspect-[16/9]">
                  {scanning ? (
                    <video ref={videoRef} className="h-full w-full object-cover" playsInline muted aria-label="Camera viewfinder for barcode scanning" />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-3 px-4 text-center text-white">
                      <div className="relative grid h-20 w-20 place-items-center rounded-3xl" style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.14)" }}>
                        <Barcode size={38} strokeWidth={1.5} />
                      </div>
                      <div>
                        <p className="font-display text-[1.2rem] font-semibold">Point. Beep. Sorted.</p>
                        <p className="mt-1 text-[0.8rem] leading-snug text-white/60">Find the barcode on the back or bottom of the product. Hold it steady inside the corner marks.</p>
                      </div>
                    </div>
                  )}
                  <span className="scan-corner tl" />
                  <span className="scan-corner tr" />
                  <span className="scan-corner bl" />
                  <span className="scan-corner br" />
                  {(scanning || lookupBusy) && <span className="scan-beam" />}
                  {scanning && (
                    <div className="pointer-events-none absolute left-1/2 top-3 -translate-x-1/2 whitespace-nowrap rounded-full px-3 py-1.5 text-[0.72rem] font-bold text-white" style={{ background: "rgba(10,10,12,0.65)", backdropFilter: "blur(8px)" }}>
                      <span className="mr-1.5 inline-block h-1.5 w-1.5 animate-pulse rounded-full" style={{ background: "var(--mint)" }} />
                      Searching for a barcode…
                    </div>
                  )}
                  {lookupBusy && (
                    <div className="absolute inset-0 grid place-items-center" style={{ background: "rgba(10,10,12,0.55)", backdropFilter: "blur(4px)" }}>
                      <div className="rounded-2xl px-4 py-3 text-center text-white" style={{ background: "rgba(10,10,12,0.7)" }}>
                        <RefreshCw size={20} className="mx-auto animate-spin" />
                        <p className="mt-2 text-[0.8rem] font-semibold">Looking up {barcodeInput}…</p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {scanning ? (
                    <button type="button" className="btn" onClick={() => setScanning(false)}>
                      <CameraOff size={17} /> Stop camera
                    </button>
                  ) : (
                    <button type="button" className="btn btn-primary" onClick={startCamera} disabled={lookupBusy}>
                      <Camera size={17} /> Start camera scan
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn"
                    onClick={() => {
                      setBarcodeInput("3606000537750");
                      void runLookup("3606000537750");
                    }}
                    disabled={lookupBusy || scanning}
                  >
                    <Sparkles size={16} /> Try a demo barcode
                  </button>
                  <span className="faint ml-auto hidden items-center gap-1.5 self-center text-[0.72rem] sm:inline-flex">
                    <ShieldCheck size={13} /> Native detector → ZXing fallback
                  </span>
                </div>
                {scanError && (
                  <div className="mt-3">
                    <InlineError>{scanError}</InlineError>
                  </div>
                )}

                <div className="my-4 flex items-center gap-3">
                  <span className="hairline flex-1" style={{ borderTop: "1px solid var(--line)" }} />
                  <span className="faint text-[0.72rem] font-bold uppercase tracking-[0.14em]">or type it</span>
                  <span className="flex-1" style={{ borderTop: "1px solid var(--line)" }} />
                </div>

                <form onSubmit={onBarcodeSubmit} className="flex flex-col gap-2 sm:flex-row">
                  <div className="relative flex-1">
                    <Keyboard size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: "var(--faint)" }} />
                    <input
                      className="input !pl-10 tnum"
                      inputMode="numeric"
                      autoComplete="off"
                      placeholder="Barcode digits (e.g. 3606000537750)"
                      aria-label="Barcode number"
                      value={barcodeInput}
                      maxLength={14}
                      onChange={(e) => {
                        setBarcodeInput(e.target.value.replace(/\D/g, ""));
                        setLookupError(null);
                      }}
                    />
                  </div>
                  <button type="submit" className="btn btn-ink sm:w-auto" disabled={lookupBusy || barcodeInput.replace(/\D/g, "").length < 6}>
                    {lookupBusy ? <RefreshCw size={16} className="animate-spin" /> : <ScanLine size={17} />}
                    {lookupBusy ? "Looking up…" : "Look up"}
                  </button>
                </form>
                {lookupError && (
                  <div className="mt-3">
                    <InlineError>{lookupError}</InlineError>
                  </div>
                )}
                {lookupNotice && (
                  <div className="mt-3 space-y-2">
                    <Notice tone={lookupNotice.tone}>{lookupNotice.text}</Notice>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => {
                        setManualPrefill(lookupNotice.prefill || { barcode: barcodeInput });
                        setManualOpen(true);
                      }}
                    >
                      <ClipboardList size={15} /> Add it manually
                    </button>
                  </div>
                )}
                {found && foundAnalysis && (
                  <div className="glass-flat mt-3 flex flex-wrap items-center gap-3 p-3.5">
                    <ScoreRing value={foundAnalysis.score} size={62} stroke={6} color={scoreColor(foundAnalysis.score)} />
                    <div className="min-w-0 flex-1">
                      <p className="faint text-[0.72rem] font-bold uppercase tracking-[0.1em]">Found · {found.brand}</p>
                      <p className="font-display text-[1.05rem] font-semibold leading-tight">{found.name}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <TonePill tone={foundAnalysis.verdict.tone}>{foundAnalysis.verdict.label}</TonePill>
                        <span className="faint text-[0.72rem]">{foundAnalysis.knownCount} of {foundAnalysis.ingredients.length} ingredients recognised</span>
                      </div>
                    </div>
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => setSelected(candidateToProduct(found, found.source === "seed" ? "catalog" : "lookup"))}>
                      Open breakdown <ArrowRight size={14} />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* ── Label photo panel ─────────────────────────────────── */}
            {tab === "label" && (
              <div role="tabpanel" id="panel-label" aria-labelledby="tab-label">
                <input ref={labelCameraRef} type="file" accept="image/*" capture="environment" className="sr-only" aria-label="Take a photo of the ingredient label" onChange={(e) => pickLabel(e.target.files?.[0])} />
                <input ref={labelInputRef} type="file" accept="image/*" className="sr-only" aria-label="Choose a photo of the ingredient label" onChange={(e) => pickLabel(e.target.files?.[0])} />

                {!labelPreview ? (
                  <div className="flex flex-col items-center rounded-[24px] px-5 py-10 text-center" style={{ background: "var(--glass-soft)", border: "1px dashed var(--glass-border)" }}>
                    <div className="grid h-20 w-20 place-items-center rounded-3xl" style={{ background: "linear-gradient(145deg, color-mix(in srgb, var(--accent) 12%, transparent), color-mix(in srgb, var(--ink) 3%, transparent))", border: "1px solid var(--glass-border)" }}>
                      <ClipboardList size={34} strokeWidth={1.6} />
                    </div>
                    <h2 className="font-display mt-4 text-[1.5rem] font-semibold">Snap the ingredient list</h2>
                    <p className="muted mt-1.5 max-w-md text-[0.9rem] leading-relaxed">
                      Flat, well-lit, text straight and filling the frame. We&apos;ll read it on your device with Tesseract OCR, then let you tidy up any misreads before analysing.
                    </p>
                    <div className="mt-5 flex w-full flex-col justify-center gap-2 sm:flex-row">
                      <button type="button" className="btn btn-primary btn-lg" onClick={() => labelCameraRef.current?.click()}>
                        <Camera size={18} /> Take a label photo
                      </button>
                      <button type="button" className="btn btn-lg" onClick={() => labelInputRef.current?.click()}>
                        <ImagePlus size={18} /> Choose from device
                      </button>
                    </div>
                    <p className="faint mt-3 text-[0.72rem]">Occasional blockers and curved bottles make OCR cranky — pasting the INCI list is always a solid plan B.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
                    <div>
                      <div className="scan-frame aspect-[4/3]">
                        <img src={labelPreview} alt="Ingredient label preview" />
                        {ocrBusy && <span className="scan-beam" />}
                        <span className="scan-corner tl" />
                        <span className="scan-corner tr" />
                        <span className="scan-corner bl" />
                        <span className="scan-corner br" />
                      </div>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <button type="button" className="btn btn-sm" onClick={() => labelCameraRef.current?.click()} disabled={ocrBusy}>
                          <Camera size={15} /> Retake
                        </button>
                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => labelInputRef.current?.click()} disabled={ocrBusy}>
                          Change photo
                        </button>
                      </div>
                    </div>
                    <div>
                      {ocrBusy ? (
                        <div className="glass-flat flex h-full flex-col justify-center p-4" aria-live="polite">
                          <div className="flex items-center gap-2.5">
                            <RefreshCw size={17} className="animate-spin" style={{ color: "var(--accent)" }} />
                            <p className="text-[0.9rem] font-semibold">{ocrStatus || "Waking up the label reader…"}</p>
                          </div>
                          <div className="meter mt-3">
                            <span style={{ width: `${Math.max(4, Math.round(ocrProgress * 100))}%`, background: "var(--accent)" }} />
                          </div>
                          <p className="faint mt-2 text-[0.78rem] leading-relaxed">
                            {ocrProgress < 0.05 ? "First run fetches the OCR engine once (~22 MB) from this site and caches it for next time." : "Reading happens on-device. No image leaves your phone or laptop."}
                          </p>
                        </div>
                      ) : (
                        <>
                          <button type="button" className="btn btn-primary w-full" onClick={runOcr} disabled={!labelFile}>
                            <Sparkles size={17} /> Read label on-device
                          </button>
                          <p className="faint mt-2 text-[0.72rem] leading-relaxed">
                            Uses Tesseract.js. The engine loads lazily on first use (~22 MB, then cached) — nothing is sent anywhere; the photo stays in this tab.
                          </p>
                        </>
                      )}

                      {ocrError && (
                        <div className="mt-3">
                          <InlineError>{ocrError}</InlineError>
                        </div>
                      )}

                      {(ocrText || (ocrError && !ocrBusy)) && (
                        <div className="mt-4">
                          <label className="label" htmlFor="ocr-text">
                            {ocrText ? "We read this — fix anything that looks off" : "Or type / paste the list here"}
                          </label>
                          <textarea
                            id="ocr-text"
                            className="textarea !min-h-[130px] font-mono text-[0.8rem]"
                            placeholder="Aqua, Glycerin, Niacinamide…"
                            value={ocrText}
                            onChange={(e) => setOcrText(e.target.value)}
                          />
                          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                            <span className="faint text-[0.72rem]">{ocrText.length} characters</span>
                            <button type="button" className="btn btn-primary btn-sm" onClick={continueFromOcr} disabled={cleanIngredientsInput(ocrText).length < 12}>
                              Use this list <ArrowRight size={14} />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ── Paste INCI panel ──────────────────────────────────── */}
            {tab === "paste" && (
              <div role="tabpanel" id="panel-paste" aria-labelledby="tab-paste">
                <div className="flex items-start gap-3">
                  <span className="grid h-11 w-11 flex-none place-items-center rounded-2xl" style={{ background: "color-mix(in srgb, var(--mint) 18%, transparent)", color: "var(--mint-deep)" }}>
                    <FlaskConical size={20} />
                  </span>
                  <div>
                    <h2 className="font-display text-[1.3rem] font-semibold">Got the ingredient list handy?</h2>
                    <p className="muted mt-1 text-[0.84rem] leading-relaxed">
                      Copy it from the box, the brand&apos;s website or a retailer page. Don&apos;t worry about “Ingredients:”, line breaks or bullet points — we clean that up.
                    </p>
                  </div>
                </div>
                <label className="label mt-4" htmlFor="paste-inci">
                  Ingredient list (INCI)
                </label>
                <textarea
                  id="paste-inci"
                  className="textarea !min-h-[190px] font-mono text-[0.84rem]"
                  placeholder="Aqua (Water), Glycerin, Niacinamide, Ceramide NP, Parfum…"
                  value={pasteText}
                  onChange={(e) => {
                    setPasteText(e.target.value);
                    setPasteError(null);
                  }}
                  onKeyDown={(e) => {
                    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                      e.preventDefault();
                      continueFromPaste();
                    }
                  }}
                />
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="faint text-[0.78rem]">
                    {pasteText.trim().length > 0 ? `${pasteText.trim().length} characters` : "Tip: Ctrl/⌘ + Enter continues."}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => {
                        setPasteText("Aqua, Glycerin, Niacinamide, Sodium Hyaluronate, Panthenol, Ceramide NP, Squalane, Parfum, Limonene, Alcohol Denat.");
                        setPasteError(null);
                      }}
                    >
                      Use an example
                    </button>
                    <button type="button" className="btn btn-primary" onClick={continueFromPaste} disabled={cleanIngredientsInput(pasteText).length < 12}>
                      Continue <ArrowRight size={16} />
                    </button>
                  </div>
                </div>
                {pasteError && (
                  <div className="mt-3">
                    <InlineError>{pasteError}</InlineError>
                  </div>
                )}
                <div className="glass-flat mt-4 flex items-start gap-2.5 p-3.5 text-[0.84rem] leading-relaxed">
                  <Info size={16} className="mt-0.5 flex-none" style={{ color: "var(--violet)" }} />
                  <span>
                    Next you&apos;ll give the product a name (and optional brand), check the live preview, then get the full breakdown. Nothing is saved until you tap <strong>Save to shelf</strong>.
                  </span>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Side rail */}
        <aside className="space-y-4 lg:col-span-4">
          <section className="glass card-pad" data-reveal>
            <p className="kicker">Pick your fighter</p>
            <h2 className="font-display mt-1.5 text-[1.3rem] font-semibold">Which scan should I use?</h2>
            <div className="mt-3 space-y-3.5">
              {[
                { icon: <Barcode size={17} />, title: "Barcode", body: "Fastest for sealed products already in open databases. Needs the digits, not the ingredients panel.", color: "var(--accent)" },
                { icon: <Camera size={17} />, title: "Label photo", body: "For products that aren't listed, or when the barcode is smudged. Works on-device, needs decent light and steady hands.", color: "var(--violet)" },
                { icon: <Type size={17} />, title: "Paste INCI", body: "Most reliable. Great for online shopping, samples, or when OCR gets moody.", color: "var(--mint-deep)" },
              ].map((row) => (
                <div key={row.title} className="flex gap-3">
                  <span className="grid h-9 w-9 flex-none place-items-center rounded-2xl" style={{ background: "var(--chip)", color: row.color }}>
                    {row.icon}
                  </span>
                  <div>
                    <p className="text-[0.84rem] font-bold">{row.title}</p>
                    <p className="muted text-[0.8rem] leading-relaxed">{row.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="glass-tint p-5" data-reveal>
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-2xl" style={{ background: "var(--chip)" }}>
                <Lock size={17} />
              </span>
              <h3 className="font-display text-[1.05rem] font-semibold leading-tight">What leaves your device?</h3>
            </div>
            <ul className="mt-3 space-y-2.5 text-[0.84rem] leading-relaxed">
              <li className="flex gap-2.5">
                <Check size={15} className="mt-1 flex-none" style={{ color: "var(--mint-deep)" }} />
                <span>Camera frames and label photos: <strong>never uploaded</strong>. Decoding and OCR run locally.</span>
              </li>
              <li className="flex gap-2.5">
                <Check size={15} className="mt-1 flex-none" style={{ color: "var(--mint-deep)" }} />
                <span>A barcode lookup sends only the digits to this site&apos;s API, which asks Open Beauty Facts. Searches send only your search text.</span>
              </li>
              <li className="flex gap-2.5">
                <Check size={15} className="mt-1 flex-none" style={{ color: "var(--mint-deep)" }} />
                <span>Saved products and ingredient results live in this browser unless you turn on encrypted sync.</span>
              </li>
            </ul>
          </section>

          <Notice tone="tip">
            Ingredient lists come from Open Beauty Facts (open data) or your own photos — brands reformulate, and online listings can be out of date. The label on your product is the source of truth.
          </Notice>

          <div className="glass-flat flex items-start gap-2.5 px-4 py-3 text-[0.78rem] leading-relaxed" style={{ color: "var(--muted)" }}>
            <Info size={15} className="mt-0.5 flex-none" style={{ color: "var(--violet)" }} />
            <span>
              An ingredient score isn&apos;t a safety verdict. It&apos;s a personalised “how friendly is this formula to the skin you told us about” nudge. Patch test anything new.
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}

/** Tidy raw OCR output: fix common hyphens/line splits, strip label noise, collapse whitespace. */
function cleanOcrText(raw: string): string {
  return raw
    .replace(/\r/g, "\n")
    .replace(/([A-Za-z])-\n([A-Za-z])/g, "$1$2")
    .replace(/\n+/g, ", ")
    .replace(/\s*\|\s*/g, ", ")
    .replace(/\s*•\s*/g, ", ")
    .replace(/\s+,\s+/g, ", ")
    .replace(/,\s*,+/g, ", ")
    .replace(/[ \t]+/g, " ")
    .replace(/^[\s,]+|[\s,]+$/g, "")
    .trim();
}
