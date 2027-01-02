"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  BookmarkPlus,
  Check,
  ChevronDown,
  ChevronUp,
  FlaskConical,
  ListPlus,
  ShieldAlert,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Sheet, ScoreRing, TonePill, Notice, InlineError } from "./ui";
import { useApp, makeId } from "./AppProvider";
import { analyzeProduct, scoreColor } from "@/lib/ingredients";
import { sourceLabel } from "@/lib/products";
import { SCHEDULE_PRESETS, STEP_META, STEP_ORDER, stepCategoryFromProduct } from "@/lib/routine";
import { SHELF_STATUS_META } from "@/lib/shelf";
import { SHELF_STATUSES, type Period, type Product, type RoutineStep, type ShelfStatus, type StepCategory } from "@/lib/types";

function currentTimestamp(): number {
  return Date.now();
}

export default function ProductDetail({
  product,
  onClose,
  alreadySaved,
}: {
  product: Product | null;
  onClose: () => void;
  alreadySaved?: boolean;
}) {
  const { profile, products, saveProduct, removeProduct, addStep, steps, toast } = useApp();
  const [showAllIngredients, setShowAllIngredients] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [added, setAdded] = useState(false);
  const [period, setPeriod] = useState<Period>("AM");
  const [category, setCategory] = useState<StepCategory>("treat");
  const [presetId, setPresetId] = useState("daily");
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState("");

  const isSavedInShelf = useMemo(() => products.some((p) => p.id === product?.id), [products, product]);
  const savedProduct = useMemo(() => products.find((p) => p.id === product?.id), [products, product]);

  useEffect(() => {
    setStatusNote(savedProduct?.statusNote || "");
  }, [savedProduct?.id, savedProduct?.statusNote]);

  useEffect(() => {
    if (!product) return;
    setShowAllIngredients(false);
    setSaved(!!alreadySaved || isSavedInShelf);
    setAdded(false);
    setConfirmRemove(false);
    setError(null);
    const defaultPeriod: Period = product.category === "sunscreen" ? "AM" : product.category === "treatment" || product.category === "mask" ? "PM" : "AM";
    setPeriod(defaultPeriod);
    setCategory(stepCategoryFromProduct(product.category));
    setPresetId(product.category === "treatment" || product.category === "mask" ? "mwf" : "daily");
  }, [product, alreadySaved, isSavedInShelf]);

  const analysis = useMemo(() => {
    if (!product) return null;
    return analyzeProduct(product.ingredientsText, { skinType: profile.skinType, concerns: profile.concerns });
  }, [product, profile]);

  if (!product || !analysis) return null;

  const linkedStep = steps.find((s) => s.productId === product.id);
  const vColor = scoreColor(analysis.score);
  const visibleIngredients = showAllIngredients ? analysis.ingredients : analysis.ingredients.slice(0, 12);
  const preset = SCHEDULE_PRESETS.find((p) => p.id === presetId) || SCHEDULE_PRESETS[0];

  const onSave = async () => {
    setSaving(true);
    setError(null);
    try {
      await saveProduct({ ...product, updatedAt: Date.now() });
      setSaved(true);
      toast(`${product.name} is on your shelf.`, "success");
    } catch {
      setError("Couldn't save that product to your shelf. Try again.");
    } finally {
      setSaving(false);
    }
  };

  const onRemove = async () => {
    if (!confirmRemove) {
      setConfirmRemove(true);
      return;
    }
    await removeProduct(product.id);
    toast("Removed from your shelf.", "default");
    onClose();
  };

  const onSetStatus = async (status: ShelfStatus) => {
    const current = savedProduct;
    if (!current) return;
    const now = currentTimestamp();
    try {
      await saveProduct({
        ...current,
        shelfStatus: status,
        statusUpdatedAt: now,
        updatedAt: now,
      });
      toast(`Marked as ${SHELF_STATUS_META[status].label.toLowerCase()}.`, "success");
    } catch {
      setError("Couldn't update that status. Try again.");
    }
  };

  const saveStatusNote = async () => {
    const current = savedProduct;
    if (!current) return;
    const note = statusNote.trim();
    if ((current.statusNote || "") === note) return;
    try {
      await saveProduct({
        ...current,
        statusNote: note || undefined,
        updatedAt: Date.now(),
      });
    } catch {
      setError("Couldn't save that note. Try again.");
    }
  };

  const onAddRoutine = async () => {
    if (linkedStep) {
      toast("That product is already in your routine.", "default");
      return;
    }
    const now = Date.now();
    const step: RoutineStep = {
      id: makeId("step"),
      period,
      category,
      name: product.name,
      productId: product.id,
      days: [...preset.days],
      createdAt: now,
      updatedAt: now,
    };
    try {
      if (!saved && !isSavedInShelf) await saveProduct({ ...product, updatedAt: now });
      await addStep(step);
      setSaved(true);
      setAdded(true);
      toast(`Added to your ${period === "AM" ? "morning" : "evening"} routine (${preset.label.toLowerCase()}).`, "success");
    } catch {
      setError("Couldn't add that to your routine. Try again.");
    }
  };

  return (
    <Sheet
      open={!!product}
      onClose={onClose}
      title={product.name}
      subtitle={`${product.brand}${product.barcode ? ` · ${product.barcode}` : ""}`}
      maxWidth={620}
    >
      <div className="space-y-4">
        {/* Verdict */}
        <div className="glass-tint p-4">
          <div className="flex items-center gap-4">
            {product.imageUrl ? (
              <img
                src={product.imageUrl}
                alt=""
                className="hidden h-20 w-20 flex-none rounded-2xl border object-cover sm:block"
                style={{ borderColor: "var(--glass-border)", background: "var(--chip)" }}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = "none";
                }}
              />
            ) : (
              <div className="hidden h-20 w-20 flex-none place-items-center rounded-2xl sm:grid" style={{ background: "var(--chip)" }}>
                <FlaskConical size={28} style={{ color: "var(--muted)" }} />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <TonePill tone={analysis.verdict.tone}>
                  {analysis.verdict.label}
                </TonePill>
                <span className="chip" title={analysis.confidence.detail}>{analysis.confidence.label}</span>
                <span className="chip">{sourceLabel(product.source)}</span>
              </div>
              <p className="muted mt-2 hidden text-[0.84rem] leading-snug sm:block">{analysis.verdict.blurb}</p>
            </div>
            <ScoreRing value={analysis.score} size={76} stroke={7} label="match" color={vColor} />
          </div>
          <p className="muted mt-3 text-[0.84rem] leading-snug sm:hidden">{analysis.verdict.blurb}</p>
          <p className="faint mt-2 text-[0.76rem] leading-snug">
            {analysis.ingredients.length > 0
              ? `${analysis.knownCount} of ${analysis.ingredients.length} ingredients recognised. `
              : ""}
            Ingredient-match score — a rough guide from our dictionary and your profile, not a safety rating.
          </p>
        </div>

        {analysis.lowConfidence && (
          <Notice tone="warn">
            <strong>Low confidence read.</strong> {analysis.confidence.detail} Check the ingredient list photo or add it manually for a clearer read.
          </Notice>
        )}

        {analysis.flags.length > 0 && (
          <div className="space-y-2">
            {(["contextual", "universal"] as const).map((scope) => {
              const list = analysis.flags.filter((f) => f.scope === scope);
              if (!list.length) return null;
              return (
                <div key={scope}>
                  <p className="faint mb-1 text-[0.72rem] font-semibold uppercase tracking-[0.1em]">
                    {scope === "contextual" ? "Depends on your skin or how you use it" : "General use notes"}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {list.map((f) => (
                      <span key={f.key} className="chip" title={f.detail}>
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ background: f.tone === "good" ? "var(--mint)" : f.tone === "caution" ? "var(--danger)" : "var(--lemon)" }}
                        />
                        {f.label}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap gap-2">
          <button type="button" className={`btn ${saved ? "btn-mint" : "btn-primary"}`} onClick={onSave} disabled={saving || saved}>
            {saved ? <Check size={17} /> : <BookmarkPlus size={17} />}
            {saved ? "On your shelf" : saving ? "Saving…" : "Save to shelf"}
          </button>
          {(saved || isSavedInShelf) && (
            <button type="button" className={`btn btn-ghost btn-danger ${confirmRemove ? "!bg-[color-mix(in_srgb,var(--danger)_14%,transparent)]" : ""}`} onClick={onRemove}>
              <Trash2 size={16} />
              {confirmRemove ? "Tap again to remove" : "Remove"}
            </button>
          )}
        </div>

        {error && <InlineError>{error}</InlineError>}

        {/* Shelf status */}
        {(saved || isSavedInShelf) && savedProduct && (
          <div className="glass-flat p-3.5">
            <p className="kicker mb-2">What&apos;s happening with it?</p>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Shelf status">
              {SHELF_STATUSES.map((st) => {
                const active = savedProduct.shelfStatus === st;
                const meta = SHELF_STATUS_META[st];
                return (
                  <button
                    key={st}
                    type="button"
                    className="chip transition-all active:scale-95"
                    aria-pressed={active}
                    onClick={() => onSetStatus(st)}
                    title={meta.blurb}
                    style={active ? { background: "var(--ink)", color: "var(--bg)", borderColor: "transparent" } : undefined}
                  >
                    {meta.label}
                  </button>
                );
              })}
            </div>
            <label className="label mt-3" htmlFor="shelf-status-note">
              Why? (optional)
            </label>
            <input
              id="shelf-status-note"
              className="input"
              maxLength={120}
              placeholder={SHELF_STATUS_META[savedProduct.shelfStatus || "using"].placeholder}
              value={statusNote}
              onChange={(e) => setStatusNote(e.target.value)}
              onBlur={saveStatusNote}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  (e.currentTarget as HTMLInputElement).blur();
                }
              }}
            />
            <p className="faint mt-1.5 text-[0.72rem] leading-snug">
              Shown on your shelf and progress timeline. No judgement — stopping something is useful data too.
            </p>
          </div>
        )}

        {/* What the ingredients do */}
        {analysis.roles.length > 0 && (
          <div>
            <h3 className="font-display mb-2 flex items-center gap-1.5 text-[1.05rem] font-semibold">
              <FlaskConical size={16} style={{ color: "var(--mint-deep)" }} /> What the ingredients do
            </h3>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {analysis.roles.slice(0, 8).map((role) => (
                <div key={role.id} className="glass-flat px-3.5 py-2.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[0.84rem] font-semibold">{role.label}</span>
                    <span className="faint tnum text-[0.72rem]">{role.count}</span>
                  </div>
                  <p className="muted mt-0.5 text-[0.76rem] leading-snug">
                    {role.examples.join(", ")}
                    {role.count > role.examples.length ? "…" : ""}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Highlights */}
        {analysis.highlights.length > 0 && (
          <div>
            <h3 className="font-display mb-2 flex items-center gap-1.5 text-[1.05rem] font-semibold">
              <Sparkles size={16} style={{ color: "var(--lemon)" }} /> Ingredients doing the work
            </h3>
            <div className="space-y-2">
              {analysis.highlights.map((h) => (
                <div key={h.info.id + h.raw} className="glass-flat px-3.5 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[0.9rem] font-semibold">{h.info.inci}</span>
                    <span className="chip !py-0.5 !text-[0.72rem]">{h.info.fn}</span>
                  </div>
                  <p className="muted mt-1 text-[0.8rem] leading-relaxed">{h.info.blurb}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Watch list */}
        {analysis.watch.length > 0 && (
          <div>
            <h3 className="font-display mb-1 flex items-center gap-1.5 text-[1.05rem] font-semibold">
              <ShieldAlert size={16} style={{ color: "var(--peach)" }} /> Keep an eye on
            </h3>
            <p className="muted mb-2 text-[0.8rem] leading-snug">
              Not automatically “bad” — these depend on your skin, how much is in the formula (labels don&apos;t say) and how often you use it.
            </p>
            <div className="space-y-2">
              {analysis.watch.map((w) => (
                <div
                  key={w.info.id}
                  className="rounded-2xl px-3.5 py-3"
                  style={{
                    background: "color-mix(in srgb, var(--peach) 9%, transparent)",
                    border: "1px solid color-mix(in srgb, var(--peach) 26%, transparent)",
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[0.9rem] font-semibold">{w.info.inci}</span>
                    <TonePill tone={w.info.rating === "caution" ? "caution" : "watch"}>{w.info.fn}</TonePill>
                  </div>
                  <p className="mt-1 text-[0.8rem] leading-relaxed" style={{ color: "var(--ink-soft)" }}>{w.reason}</p>
                  {w.info.note && <p className="faint mt-1 text-[0.78rem] leading-relaxed">{w.info.note}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Compatibility */}
        {analysis.compatibility.length > 0 && (
          <div>
            <h3 className="font-display mb-1 text-[1.05rem] font-semibold">How to play nicely</h3>
            <p className="muted mb-2 text-[0.8rem] leading-snug">
              General precautions from common usage patterns — not hard rules. Frequency, concentration and your own tolerance matter.
            </p>
            <div className="space-y-2">
              {analysis.compatibility.map((c, i) => (
                <Notice key={i} tone={c.level === "warn" ? "warn" : c.level === "good" ? "good" : "tip"}>
                  <strong>{c.title}.</strong> {c.detail}
                </Notice>
              ))}
            </div>
          </div>
        )}

        {/* Add to routine */}
        <div className="glass-flat p-4">
          <h3 className="font-display mb-1 flex items-center gap-1.5 text-[1.05rem] font-semibold">
            <ListPlus size={17} style={{ color: "var(--accent)" }} /> Put it on the rota
          </h3>
          {linkedStep ? (
            <p className="muted text-[0.84rem] leading-relaxed">
              Already in your routine: <strong>{linkedStep.period === "AM" ? "Morning" : "Evening"}</strong> · {STEP_META[linkedStep.category].label}. Edit it on the Routine tab.
            </p>
          ) : (
            <>
              <p className="muted mb-3 text-[0.84rem] leading-relaxed">
                {added ? "Added — you can fine-tune it on the Routine tab." : "We'll add it as a step with sensible timing. Adjust anything later."}
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <select className="select" value={period} onChange={(e) => setPeriod(e.target.value as Period)} aria-label="Routine period">
                  <option value="AM">Morning (AM)</option>
                  <option value="PM">Evening (PM)</option>
                </select>
                <select className="select" value={category} onChange={(e) => setCategory(e.target.value as StepCategory)} aria-label="Step type">
                  {STEP_ORDER.map((c) => (
                    <option key={c} value={c}>{STEP_META[c].label}</option>
                  ))}
                </select>
                <select className="select" value={presetId} onChange={(e) => setPresetId(e.target.value)} aria-label="How often">
                  {SCHEDULE_PRESETS.map((p) => (
                    <option key={p.id} value={p.id}>{p.label}</option>
                  ))}
                </select>
              </div>
              <button type="button" className="btn btn-mint mt-3 w-full" onClick={onAddRoutine}>
                <ListPlus size={17} /> Add to {period === "AM" ? "morning" : "evening"} routine
              </button>
            </>
          )}
        </div>

        {/* Full ingredients */}
        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <h3 className="font-display text-[1.05rem] font-semibold">
              Full ingredient list <span className="muted text-sm font-normal">({analysis.ingredients.length})</span>
            </h3>
            <span className="muted text-[0.72rem]">
              {analysis.knownCount} recognised{analysis.unknownCount > 0 ? ` · ${analysis.unknownCount} unknown` : ""}
            </span>
          </div>
          {analysis.ingredients.length === 0 ? (
            <p className="muted text-sm">No ingredient list saved for this product yet.</p>
          ) : (
            <>
              <div className="flex flex-wrap gap-1.5">
                {visibleIngredients.map((ing) => {
                  const tone = ing.info?.rating;
                  return (
                    <span
                      key={`${ing.normalized}-${ing.position}`}
                      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.78rem] font-medium"
                      style={{
                        background:
                          tone === "caution"
                            ? "color-mix(in srgb, var(--danger) 13%, transparent)"
                            : tone === "watch"
                              ? "color-mix(in srgb, var(--peach) 15%, transparent)"
                              : tone === "good"
                                ? "color-mix(in srgb, var(--mint) 14%, transparent)"
                                : "var(--chip)",
                        border: "1px solid var(--chip-border)",
                        color: ing.info ? "var(--ink-soft)" : "var(--muted)",
                      }}
                      title={ing.info ? `${ing.info.fn} — ${ing.info.blurb}` : "Not in our dictionary yet — we won't guess."}
                    >
                      {ing.raw}
                      {!ing.info && <span className="faint text-[0.72rem]">· unknown</span>}
                    </span>
                  );
                })}
              </div>
              {analysis.ingredients.length > 12 && (
                <button type="button" className="btn btn-ghost btn-sm mt-2.5" onClick={() => setShowAllIngredients((v) => !v)}>
                  {showAllIngredients ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  {showAllIngredients ? "Show fewer" : `Show all ${analysis.ingredients.length} ingredients`}
                </button>
              )}
            </>
          )}
        </div>

        <Notice tone="info">
          <strong>What the label can&apos;t tell us:</strong> INCI lists don&apos;t show concentration, pH or how a formula is made, and everyone&apos;s skin is different. Unknown ingredients aren&apos;t assumed bad. The match score is a rough guide from our dictionary and your profile — not a safety rating, allergy test or diagnosis.
        </Notice>

        <Notice tone="info">
          Skincare is personal and labels change. Patch test new products, and if something stings, burns or persists, stop and ask a pharmacist or doctor.
        </Notice>
      </div>
    </Sheet>
  );
}
