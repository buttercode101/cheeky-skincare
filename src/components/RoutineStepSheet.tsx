"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Trash2 } from "lucide-react";
import { Sheet, InlineError, Notice } from "./ui";
import { useApp, makeId } from "./AppProvider";
import { DAY_LABELS, EVERY_DAY, SCHEDULE_PRESETS, STEP_META, STEP_ORDER, stepCategoryFromProduct } from "@/lib/routine";
import type { Period, RoutineStep, StepCategory } from "@/lib/types";

export default function RoutineStepSheet({
  open,
  onClose,
  step,
  defaultPeriod = "AM",
  defaultCategory,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  step?: RoutineStep | null;
  defaultPeriod?: Period;
  defaultCategory?: StepCategory;
  onSaved?: (step: RoutineStep) => void;
}) {
  const { products, addStep, updateStep, removeStep, toast } = useApp();
  const [period, setPeriod] = useState<Period>(defaultPeriod);
  const [category, setCategory] = useState<StepCategory>("cleanse");
  const [name, setName] = useState("");
  const [productId, setProductId] = useState("");
  const [days, setDays] = useState<number[]>([...EVERY_DAY]);
  const [time, setTime] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setConfirmDelete(false);
    if (step) {
      setPeriod(step.period);
      setCategory(step.category);
      setName(step.name);
      setProductId(step.productId || "");
      setDays([...step.days]);
      setTime(step.time || "");
      setNotes(step.notes || "");
    } else {
      setPeriod(defaultPeriod);
      setCategory(defaultCategory || (defaultPeriod === "AM" ? "cleanse" : "cleanse"));
      setName("");
      setProductId("");
      setDays([...EVERY_DAY]);
      setTime(defaultPeriod === "AM" ? "08:00" : "21:00");
      setNotes("");
    }
  }, [open, step, defaultPeriod, defaultCategory]);

  const linkedProduct = useMemo(() => products.find((p) => p.id === productId), [products, productId]);

  const onPickProduct = (id: string) => {
    setProductId(id);
    const p = products.find((x) => x.id === id);
    if (p) {
      setName(p.name);
      if (!step) setCategory(stepCategoryFromProduct(p.category));
    }
  };

  const toggleDay = (d: number) => {
    setDays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d].sort((a, b) => a - b)));
  };

  const save = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Give this step a name — e.g. “Gentle cleanser”.");
      return;
    }
    if (days.length === 0) {
      setError("Pick at least one day. Even once a week counts.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const now = Date.now();
      if (step) {
        const next: RoutineStep = {
          ...step,
          period,
          category,
          name: trimmed.slice(0, 60),
          productId: productId || undefined,
          days: [...days].sort((a, b) => a - b),
          time: time || undefined,
          notes: notes.trim() || undefined,
          updatedAt: now,
        };
        await updateStep(next);
        toast("Step updated.", "success");
        onSaved?.(next);
      } else {
        const next: RoutineStep = {
          id: makeId("step"),
          period,
          category,
          name: trimmed.slice(0, 60),
          productId: productId || undefined,
          days: [...days].sort((a, b) => a - b),
          time: time || undefined,
          notes: notes.trim() || undefined,
          createdAt: now,
          updatedAt: now,
        };
        await addStep(next);
        toast(`${period === "AM" ? "Morning" : "Evening"} step added.`, "success");
        onSaved?.(next);
      }
      onClose();
    } catch {
      setError("Couldn't save that step. Try again.");
    } finally {
      setSaving(false);
    }
  };

  const del = async () => {
    if (!step) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    await removeStep(step.id);
    toast("Step removed. Its past tick marks went with it.", "default");
    onClose();
  };

  const presetActive = (pd: number[]) => pd.length === days.length && [...pd].sort().join(",") === [...days].sort().join(",");

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={step ? "Edit step" : "Add a step"}
      subtitle="Routine order matters a little, consistency matters a lot. Keep it kind to your skin."
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <span className="label">When?</span>
            <div className="segment w-full">
              {(["AM", "PM"] as Period[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  className="flex-1"
                  data-active={period === p}
                  onClick={() => setPeriod(p)}
                  aria-pressed={period === p}
                >
                  {p === "AM" ? "☀️ Morning" : "🌙 Evening"}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="label" htmlFor="step-category">
              Step type
            </label>
            <select id="step-category" className="select" value={category} onChange={(e) => setCategory(e.target.value as StepCategory)}>
              {STEP_ORDER.map((c) => (
                <option key={c} value={c}>
                  {STEP_META[c].label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {products.length > 0 && (
          <div>
            <label className="label" htmlFor="step-product">
              Link a product from your shelf <span className="font-normal">(optional)</span>
            </label>
            <select id="step-product" className="select" value={productId} onChange={(e) => onPickProduct(e.target.value)}>
              <option value="">No product — just a step name</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.brand} — {p.name}
                </option>
              ))}
            </select>
            {linkedProduct && (
              <p className="faint mt-1.5 text-[0.74rem] leading-snug">
                Clash checks will use the ingredient list saved for {linkedProduct.name}.
              </p>
            )}
          </div>
        )}

        <div>
          <label className="label" htmlFor="step-name">
            Step name
          </label>
          <input
            id="step-name"
            className="input"
            placeholder="e.g. Gentle cleanser, Vitamin C serum, SPF 50"
            value={name}
            maxLength={60}
            onChange={(e) => {
              setName(e.target.value);
              setError(null);
            }}
          />
        </div>

        <div>
          <span className="label">Which days?</span>
          <div className="mb-2 flex flex-wrap gap-1.5">
            {SCHEDULE_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                className="chip transition-all active:scale-95"
                onClick={() => setDays([...p.days])}
                style={presetActive(p.days) ? { background: "var(--ink)", color: "var(--bg)", borderColor: "transparent" } : undefined}
                aria-pressed={presetActive(p.days)}
              >
                {p.label}
              </button>
            ))}
          </div>
          <div className="flex gap-1.5">
            {EVERY_DAY.map((d) => {
              const active = days.includes(d);
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => toggleDay(d)}
                  aria-pressed={active}
                  aria-label={`${DAY_LABELS[d]} ${active ? "on" : "off"}`}
                  className="flex h-10 flex-1 items-center justify-center rounded-xl text-[0.72rem] font-bold transition-all active:scale-95"
                  style={{
                    background: active ? "linear-gradient(140deg, color-mix(in srgb, var(--accent) 38%, transparent), color-mix(in srgb, var(--peach) 26%, transparent))" : "var(--chip)",
                    border: `1px solid ${active ? "color-mix(in srgb, var(--accent) 55%, transparent)" : "var(--chip-border)"}`,
                    color: active ? "var(--ink)" : "var(--muted)",
                  }}
                >
                  {DAY_LABELS[d].slice(0, 1)}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="step-time">
              Reminder time <span className="font-normal">(optional)</span>
            </label>
            <input id="step-time" type="time" className="input" value={time} onChange={(e) => setTime(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="step-notes">
              Note <span className="font-normal">(optional)</span>
            </label>
            <input id="step-notes" className="input" placeholder="2 pumps, damp skin…" value={notes} maxLength={120} onChange={(e) => setNotes(e.target.value)} />
          </div>
        </div>

        {period === "PM" && ["treat", "tone"].includes(category) && (
          <Notice tone="tip">Evening is the usual shift for actives. If this is an acid or retinoid, start 1–2 nights a week — and don&apos;t stack it with another one.</Notice>
        )}

        {error && <InlineError>{error}</InlineError>}

        <div className="flex items-center justify-between gap-2 pt-1">
          {step ? (
            <button type="button" className={`btn btn-ghost btn-danger ${confirmDelete ? "!bg-[color-mix(in_srgb,var(--danger)_14%,transparent)]" : ""}`} onClick={del}>
              <Trash2 size={16} />
              {confirmDelete ? "Tap again to remove" : "Remove"}
            </button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="button" className="btn btn-primary" onClick={save} disabled={saving}>
              {saving ? "Saving…" : step ? "Save changes" : "Add step"}
            </button>
          </div>
        </div>
      </div>
    </Sheet>
  );
}
