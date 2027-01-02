"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Sparkles } from "lucide-react";
import { useApp } from "./AppProvider";
import { InlineError, ScoreRing, Sheet } from "./ui";
import { analyzeProduct, CATEGORY_LABELS, inferCategory, scoreColor } from "@/lib/ingredients";
import { cleanIngredientsInput, looksLikeIngredients } from "@/lib/products";
import type { Product, ProductCategory } from "@/lib/types";

export interface ManualPrefill {
  name?: string;
  brand?: string;
  ingredients?: string;
  barcode?: string;
  source?: "manual" | "ocr";
}

export default function ManualProductSheet({
  open,
  onClose,
  onAnalyse,
  prefill,
}: {
  open: boolean;
  onClose: () => void;
  onAnalyse: (product: Product) => void;
  prefill?: ManualPrefill | null;
}) {
  const { profile } = useApp();
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [category, setCategory] = useState<ProductCategory | "auto">("auto");
  const [ingredients, setIngredients] = useState("");
  const [barcode, setBarcode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName(prefill?.name || "");
    setBrand(prefill?.brand || "");
    setCategory("auto");
    setIngredients(prefill?.ingredients ? cleanIngredientsInput(prefill.ingredients) : "");
    setBarcode(prefill?.barcode ? prefill.barcode.replace(/\D/g, "") : "");
    setError(null);
    setTouched(false);
  }, [open, prefill]);

  const cleaned = cleanIngredientsInput(ingredients);
  const preview = useMemo(() => {
    if (!looksLikeIngredients(cleaned)) return null;
    return analyzeProduct(cleaned, { skinType: profile.skinType, concerns: profile.concerns });
  }, [cleaned, profile]);

  const submit = () => {
    setTouched(true);
    const n = name.trim();
    if (!n) {
      setError("Give the product a name so you recognise it on your shelf.");
      return;
    }
    if (!looksLikeIngredients(cleaned)) {
      setError("The ingredient list looks too short or incomplete. Paste the full INCI list — usually comma-separated — or add it later.");
      return;
    }
    const cat = category === "auto" ? inferCategory(`${brand} ${n}`, cleaned) : category;
    const now = Date.now();
    const product: Product = {
      id: `p-${now.toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      name: n.slice(0, 90),
      brand: brand.trim().slice(0, 60) || "My product",
      category: cat,
      ingredientsText: cleaned.slice(0, 3500),
      barcode: barcode.replace(/\D/g, "") || undefined,
      source: prefill?.source === "ocr" ? "ocr" : "manual",
      createdAt: now,
      updatedAt: now,
    };
    setError(null);
    onAnalyse(product);
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={prefill?.source === "ocr" ? "Check what we read" : "Add a product manually"}
      subtitle={
        prefill?.source === "ocr"
          ? "OCR isn't perfect — fix any misread words, add the product name and brand, then see the full breakdown."
          : "Paste the ingredient list from the box or the brand's website. We'll parse it, explain what we recognise, and admit what we don't."
      }
      maxWidth={600}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="manual-name">
              Product name
            </label>
            <input id="manual-name" className="input" placeholder="e.g. Gentle Gel Cleanser" value={name} maxLength={90} onChange={(e) => { setName(e.target.value); setError(null); }} />
            {touched && !name.trim() && <p className="mt-1 text-[0.78rem]" style={{ color: "var(--danger)" }}>Name is needed.</p>}
          </div>
          <div>
            <label className="label" htmlFor="manual-brand">
              Brand <span className="font-normal">(optional)</span>
            </label>
            <input id="manual-brand" className="input" placeholder="e.g. Byoma" value={brand} maxLength={60} onChange={(e) => setBrand(e.target.value)} />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="manual-category">
              Category
            </label>
            <select id="manual-category" className="select" value={category} onChange={(e) => setCategory(e.target.value as ProductCategory | "auto")}>
              <option value="auto">Detect automatically</option>
              {(Object.keys(CATEGORY_LABELS) as ProductCategory[]).map((c) => (
                <option key={c} value={c}>
                  {CATEGORY_LABELS[c]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="manual-barcode">
              Barcode <span className="font-normal">(optional)</span>
            </label>
            <input id="manual-barcode" className="input" inputMode="numeric" placeholder="Digits under the barcode" value={barcode} maxLength={14} onChange={(e) => setBarcode(e.target.value.replace(/\D/g, ""))} />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="manual-ingredients">
            Ingredient list (INCI)
          </label>
          <textarea
            id="manual-ingredients"
            className="textarea !min-h-[140px] font-mono text-[0.84rem]"
            placeholder="Aqua, Glycerin, Niacinamide, Ceramide NP, Parfum…"
            value={ingredients}
            onChange={(e) => {
              setIngredients(e.target.value);
              setError(null);
            }}
          />
          <div className="mt-1.5 flex items-center justify-between gap-2 text-[0.78rem]">
            <span className="faint">{cleaned.length > 0 ? `${cleaned.length} characters` : "Paste it as printed — commas, line breaks and “Ingredients:” are all fine."}</span>
            {cleaned.length > 0 && (
              <button type="button" className="font-semibold" style={{ color: "var(--accent-deep)" }} onClick={() => setIngredients("")}>
                Clear
              </button>
            )}
          </div>
        </div>

        {preview && (
          <div className="glass-flat flex items-center gap-3 p-3.5">
            <ScoreRing value={preview.score} size={64} stroke={6} color={scoreColor(preview.score)} />
            <div className="min-w-0">
              <p className="text-[0.84rem] font-bold">
                Live preview: {preview.verdict.label} <span className="muted font-normal">· {preview.knownCount} of {preview.ingredients.length} recognised</span>
              </p>
              <p className="muted text-[0.78rem] leading-snug">{preview.verdict.blurb}</p>
            </div>
          </div>
        )}

        {error && <InlineError>{error}</InlineError>}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <span className="faint text-[0.72rem]">Saved only when you tap “Save to shelf” next.</span>
          <div className="flex w-full flex-col-reverse gap-2 sm:w-auto sm:flex-row">
            <button type="button" className="btn btn-ghost w-full sm:w-auto" onClick={onClose}>
              Cancel
            </button>
            <button type="button" className="btn btn-primary w-full sm:w-auto" onClick={submit}>
              <Sparkles size={16} /> Analyse ingredients
            </button>
          </div>
        </div>
      </div>
    </Sheet>
  );
}
