"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Barcode,
  Camera,
  FlaskConical,
  Plus,
  ScanLine,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import ProductDetail from "@/components/ProductDetail";
import ManualProductSheet from "@/components/ManualProductSheet";
import type { ManualPrefill } from "@/components/ManualProductSheet";
import { EmptyState, Notice, ScoreRing, SectionTitle, Skeleton, TonePill } from "@/components/ui";
import { analyzeProduct, CATEGORY_LABELS, scoreColor } from "@/lib/ingredients";
import { buildShelf, shelfHeadline, SHELF_STATUS_META } from "@/lib/shelf";
import {
  candidateToProduct,
  searchRemote,
  searchSeedCatalog,
  sourceLabel,
  type CatalogCandidate,
} from "@/lib/products";
import type { Product } from "@/lib/types";

export default function ProductsPage() {
  const { ready, products, profile, steps } = useApp();
  const [query, setQuery] = useState("");
  const [remote, setRemote] = useState<CatalogCandidate[]>([]);
  const [showAllResults, setShowAllResults] = useState(false);
  const [remoteLoading, setRemoteLoading] = useState(false);
  const [remoteError, setRemoteError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Product | null>(null);
  const [manualOpen, setManualOpen] = useState(false);
  const [manualPrefill, setManualPrefill] = useState<ManualPrefill | null>(null);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setRemote([]);
      setRemoteError(null);
      setRemoteLoading(false);
      return;
    }
    let alive = true;
    setRemoteLoading(true);
    setRemoteError(null);
    const t = window.setTimeout(async () => {
      const res = await searchRemote(q);
      if (!alive) return;
      setRemote(res.candidates);
      setRemoteError(res.error || null);
      setRemoteLoading(false);
    }, 500);
    return () => {
      alive = false;
      window.clearTimeout(t);
    };
  }, [query]);

  const q = query.trim();
  const localResults = useMemo(() => (q.length >= 2 ? searchSeedCatalog(q) : []), [q]);
  const mergedResults = useMemo(() => {
    const seen = new Set<string>();
    const out: CatalogCandidate[] = [];
    for (const c of [...localResults, ...remote]) {
      const key = c.code || `${c.brand}|${c.name}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(c);
    }
    return out;
  }, [localResults, remote]);

  const looksLikeInci = q.length > 30 && q.split(",").length >= 4;

  useEffect(() => {
    setShowAllResults(false);
  }, [q]);

  const concernKey = (profile.concerns || []).join(",");
  const visibleResults = useMemo(() => {
    const list = showAllResults ? mergedResults : mergedResults.slice(0, 10);
    return list.map((c) => ({
      c,
      analysis: analyzeProduct(c.ingredientsText, { skinType: profile.skinType, concerns: profile.concerns }),
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mergedResults, showAllResults, profile.skinType, concernKey]);

  const openCandidate = (c: CatalogCandidate) => {
    setSelected(candidateToProduct(c, c.source === "seed" ? "catalog" : "lookup"));
  };

  const shelf = useMemo(() => [...products].sort((a, b) => b.updatedAt - a.updatedAt), [products]);
  const shelfInfo = useMemo(() => buildShelf(products, steps), [products, steps]);
  const shelfEntryById = useMemo(() => new Map(shelfInfo.entries.map((e) => [e.product.id, e])), [shelfInfo]);

  if (!ready) {
    return (
      <div className="pb-6" aria-busy="true">
        <div className="page-head space-y-3">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-11 w-64" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>
        <Skeleton className="h-[120px] w-full !rounded-[28px]" />
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-[190px] !rounded-[28px]" />
          ))}
        </div>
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
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="kicker">Your shelf</p>
            <h1 className="page-title mt-1.5">
              Know what you&apos;re <span className="gradient-text">putting on your face.</span>
            </h1>
            <p className="page-sub">
              Search a product, scan its barcode or label, or paste the ingredient list. We explain what&apos;s inside in plain English — and flag what might not love your skin back.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/products/scan" className="btn btn-primary">
              <ScanLine size={17} /> Scan a product
            </Link>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setManualPrefill(null);
                setManualOpen(true);
              }}
            >
              <Plus size={17} /> Add manually
            </button>
          </div>
        </div>
      </div>

      {/* Search */}
      <section className="glass card-pad" data-reveal>
        <div className="relative">
          <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2" style={{ color: "var(--faint)" }} />
          <input
            className="input !min-h-[52px] !rounded-2xl !pl-11 !pr-11 text-[0.98rem]"
            placeholder="Search products"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search products"
            autoComplete="off"
            enterKeyHint="search"
          />
          {query && (
            <button type="button" className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full" onClick={() => setQuery("")} aria-label="Clear search" style={{ background: "var(--chip)" }}>
              <X size={15} />
            </button>
          )}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="faint text-[0.78rem]">Try:</span>
          {["CeraVe", "The Ordinary", "sunscreen", "BHA"].map((s) => (
            <button key={s} type="button" className="chip transition-all hover:-translate-y-0.5 active:scale-95" onClick={() => setQuery(s)}>
              {s}
            </button>
          ))}
          <span className="faint ml-auto hidden items-center gap-1.5 text-[0.72rem] sm:inline-flex">
            <Sparkles size={12} /> Starter catalogue offline · Open Beauty Facts online
          </span>
        </div>

        {q.length >= 2 && (
          <div className="mt-4 border-t pt-4" style={{ borderColor: "var(--line)" }}>
            {looksLikeInci ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3.5" style={{ background: "color-mix(in srgb, var(--mint) 10%, transparent)", border: "1px solid color-mix(in srgb, var(--mint) 26%, transparent)" }}>
                <div className="min-w-0">
                  <p className="text-[0.9rem] font-bold">That looks like an ingredient list</p>
                  <p className="muted text-[0.8rem]">Skip the product hunt — we can analyse those ingredients directly.</p>
                </div>
                <button
                  type="button"
                  className="btn btn-mint btn-sm"
                  onClick={() => {
                    setManualPrefill({ ingredients: query, source: "manual" });
                    setQuery("");
                    setManualOpen(true);
                  }}
                >
                  <FlaskConical size={15} /> Analyse as INCI list
                </button>
              </div>
            ) : (
              <>
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <h2 className="font-display text-[1.05rem] font-semibold">
                    Results {mergedResults.length > 0 && <span className="muted text-sm font-normal">({mergedResults.length})</span>}
                  </h2>
                  <div className="flex items-center gap-2 text-[0.78rem]" style={{ color: "var(--muted)" }}>
                    {remoteLoading && (
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2 w-2 animate-pulse rounded-full" style={{ background: "var(--accent)" }} /> Searching Open Beauty Facts…
                      </span>
                    )}
                    {!remoteLoading && localResults.length > 0 && <span>{localResults.length} offline match{localResults.length === 1 ? "" : "es"}</span>}
                  </div>
                </div>
                {mergedResults.length === 0 && !remoteLoading ? (
                  <div className="glass-flat px-4 py-5 text-center">
                    <p className="text-[0.9rem] font-semibold">No matches for “{q}”.</p>
                    <p className="muted mt-1 text-[0.8rem] leading-relaxed">Fancy products aren&apos;t always in open databases. Add it manually or paste the INCI list and we&apos;ll do the rest.</p>
                    <button
                      type="button"
                      className="btn btn-sm mt-3"
                      onClick={() => {
                        setManualPrefill({ name: q.slice(0, 60), source: "manual" });
                        setManualOpen(true);
                      }}
                    >
                      <Plus size={15} /> Add “{q.slice(0, 28)}{q.length > 28 ? "…" : ""}” manually
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {visibleResults.map(({ c, analysis: a }) => {
                      return (
                        <button
                          key={`${c.code}-${c.name}`}
                          type="button"
                          onClick={() => openCandidate(c)}
                          className="glass-flat flex items-center gap-3 p-3 text-left transition-all hover:-translate-y-0.5 active:scale-[0.99]"
                        >
                          <ScoreRing value={a.score} size={52} stroke={5.5} color={scoreColor(a.score)} />
                          <span className="min-w-0 flex-1">
                            <span className="faint block text-[0.72rem] font-bold uppercase tracking-[0.1em]">{c.brand}</span>
                            <span className="font-display block truncate text-[0.98rem] font-semibold leading-tight">{c.name}</span>
                            <span className="mt-1 flex flex-wrap items-center gap-1.5">
                              <span className="chip !py-0.5 !text-[0.72rem]">{CATEGORY_LABELS[c.category] || "Product"}</span>
                              <span className="faint text-[0.72rem]">{c.source === "seed" ? "Offline catalogue" : "Open Beauty Facts"}</span>
                            </span>
                          </span>
                          <ArrowRight size={16} className="flex-none" style={{ color: "var(--faint)" }} />
                        </button>
                      );
                    })}
                  </div>
                )}
                {mergedResults.length > 10 && (
                  <div className="mt-3 flex justify-center">
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowAllResults((v) => !v)}>
                      {showAllResults ? "Show fewer results" : `Show all ${mergedResults.length} results`}
                    </button>
                  </div>
                )}
                {remoteError && !remoteLoading && (
                  <p className="faint mt-3 flex items-center gap-1.5 text-[0.78rem]">
                    <Barcode size={13} /> {remoteError} {localResults.length > 0 ? "Showing offline matches." : "You can still add it manually."}
                  </p>
                )}
              </>
            )}
          </div>
        )}
      </section>

      {/* Shelf */}
      <section className="mt-5" data-reveal>
        <SectionTitle
          title={
            <>
              Saved products {shelf.length > 0 && <span className="muted text-base font-normal">({shelf.length})</span>}
            </>
          }
          sub={
            shelf.length > 0
              ? `What you own, what you're using and what you stopped — ${shelfHeadline(shelfInfo)}. Tap a product to update its status or see the breakdown.`
              : undefined
          }
        />
        {shelf.length === 0 ? (
          <div className="glass">
            <EmptyState
              icon={<FlaskConical size={26} />}
              title="Shelf’s empty. Let’s fix that."
              body="Scan the barcode on the back of a product, snap its ingredient label, or search by name. Saved products stay on this device and can be linked to routine steps for clash checks."
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  <Link href="/products/scan" className="btn btn-primary">
                    <ScanLine size={17} /> Scan a product
                  </Link>
                  <button type="button" className="btn" onClick={() => { setManualPrefill(null); setManualOpen(true); }}>
                    <Plus size={17} /> Paste ingredients instead
                  </button>
                </div>
              }
            />
            <div className="px-5 pb-5">
              <Notice tone="tip">
                No barcode handy? The starter catalogue works offline — try searching <button type="button" className="font-bold underline decoration-dotted underline-offset-2" onClick={() => setQuery("CeraVe")}>CeraVe</button>, <button type="button" className="font-bold underline decoration-dotted underline-offset-2" onClick={() => setQuery("The Ordinary")}>The Ordinary</button> or <button type="button" className="font-bold underline decoration-dotted underline-offset-2" onClick={() => setQuery("sunscreen")}>sunscreen</button>.
              </Notice>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {shelf.map((p) => {
              const a = analyzeProduct(p.ingredientsText, { skinType: profile.skinType, concerns: profile.concerns });
              const entry = shelfEntryById.get(p.id);
              const statusMeta = entry && entry.status !== "unset" ? SHELF_STATUS_META[entry.status] : null;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelected(p)}
                  className="glass card-pad group relative overflow-hidden text-left transition-transform duration-300 hover:-translate-y-1"
                >
                  <div className="flex items-start gap-3">
                    {p.imageUrl ? (
                      <img src={p.imageUrl} alt="" className="h-14 w-14 flex-none rounded-2xl border object-cover" style={{ borderColor: "var(--glass-border)", background: "var(--chip)" }} loading="lazy" onError={(e) => ((e.currentTarget as HTMLImageElement).style.display = "none")} />
                    ) : (
                      <span className="hidden h-14 w-14 flex-none place-items-center rounded-2xl sm:grid" style={{ background: "var(--chip)" }}>
                        <FlaskConical size={22} style={{ color: "var(--muted)" }} />
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="faint truncate text-[0.72rem] font-bold uppercase tracking-[0.1em]">{p.brand}</p>
                      <h3 className="font-display line-clamp-2 text-[1.05rem] font-semibold leading-tight">{p.name}</h3>
                    </div>
                    <ScoreRing value={a.score} size={58} stroke={6} color={scoreColor(a.score)} />
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    {entry && (
                      <span
                        className="chip !py-0.5 !text-[0.72rem] font-semibold"
                        style={{
                          background:
                            entry.status === "using" || entry.status === "trial"
                              ? "color-mix(in srgb, var(--mint) 18%, transparent)"
                              : entry.status === "stopped"
                                ? "color-mix(in srgb, var(--danger) 12%, transparent)"
                                : undefined,
                          borderColor:
                            entry.status === "using" || entry.status === "trial"
                              ? "color-mix(in srgb, var(--mint) 34%, transparent)"
                              : entry.status === "stopped"
                                ? "color-mix(in srgb, var(--danger) 28%, transparent)"
                                : undefined,
                        }}
                      >
                        {entry.label}
                        {entry.inRoutine ? " · in routine" : ""}
                      </span>
                    )}
                    <TonePill tone={a.verdict.tone}>{a.verdict.label}</TonePill>
                    <span className="chip !py-0.5 !text-[0.72rem]">{CATEGORY_LABELS[p.category]}</span>
                  </div>
                  {entry?.reason && (
                    <p className="muted mt-2 line-clamp-2 text-[0.78rem] leading-snug">
                      {statusMeta ? `${statusMeta.label} because: ` : "Why: "}
                      {entry.reason}
                    </p>
                  )}
                  {a.flags.filter((f) => f.tone === "caution").length > 0 && (
                    <p className="muted mt-2 text-[0.78rem] leading-snug">
                      Watch: {a.flags.filter((f) => f.tone === "caution").map((f) => f.label.toLowerCase()).join(", ")}
                    </p>
                  )}
                  <div className="mt-3 flex items-center justify-between gap-2 border-t pt-2.5" style={{ borderColor: "var(--line)" }}>
                    <span className="faint text-[0.72rem]">{sourceLabel(p.source)}</span>
                    <span className="inline-flex items-center gap-1 text-[0.78rem] font-semibold" style={{ color: "var(--accent-deep)" }}>
                      Open <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {shelf.length > 0 && (
        <section className="glass-tint mt-5 flex flex-wrap items-center justify-between gap-4 p-5" data-reveal>
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 flex-none place-items-center rounded-2xl" style={{ background: "var(--chip)" }}>
              <Camera size={20} style={{ color: "var(--accent)" }} />
            </span>
            <div>
              <h2 className="font-display text-[1.2rem] font-semibold">Got another product lurking in the bathroom?</h2>
              <p className="muted text-[0.84rem]">Barcode, label photo or a copy-paste of the INCI list — all roads lead to clarity.</p>
            </div>
          </div>
          <Link href="/products/scan" className="btn btn-primary">
            <ScanLine size={17} /> Scan a product
          </Link>
        </section>
      )}
    </div>
  );
}

