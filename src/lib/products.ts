import { SEED_PRODUCTS } from "@/data/seed-products";
import { analyzeProduct, inferCategory, CATEGORY_LABELS } from "./ingredients";
import type { Product, ProductCategory, ProductSource } from "./types";

/** A product candidate returned by search, barcode lookup or OCR. */
export interface CatalogCandidate {
  code: string;
  name: string;
  brand: string;
  quantity?: string;
  category: ProductCategory;
  ingredientsText: string;
  imageUrl?: string;
  categories?: string;
  source: "openbeautyfacts" | "seed" | "manual";
}

export function seedCandidates(): CatalogCandidate[] {
  return SEED_PRODUCTS.map((s) => ({
    code: s.barcode,
    name: s.name,
    brand: s.brand,
    category: s.category,
    ingredientsText: s.ingredientsText,
    source: "seed" as const,
  }));
}

/** Lowercase, strip diacritics and normalise curly apostrophes for forgiving search. */
function foldText(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u2018\u2019]/g, "'");
}

/** Phrases that should also match their INCI-equivalent names. */
const PHRASE_GROUPS: { pattern: RegExp; variants: string[] }[] = [
  { pattern: /\bvitamin\s+c\b/g, variants: ["vitamin c", "ascorbic", "ascorbyl", "ascorbate"] },
];

/** Everyday words → the ingredient or category names actually printed on labels. */
const TOKEN_VARIANTS: Record<string, string[]> = {
  bha: ["bha", "salicylic"],
  aha: ["aha", "glycolic", "lactic", "mandelic"],
  moisturiser: ["moisturizer"],
  moisturisers: ["moisturizer"],
  moisturising: ["moisturizing"],
  sunblock: ["sunscreen"],
  sunscreens: ["sunscreen"],
  hyaluronic: ["hyaluronic", "hyaluronate"],
  retinoid: ["retinoid", "retinol", "retinal"],
};

const STOPWORDS = new Set(["the", "and", "to", "of", "for", "in", "on", "with", "a", "an", "or", "by"]);

export function searchSeedCatalog(query: string): CatalogCandidate[] {
  const q = foldText(query.trim());
  const all = seedCandidates();
  if (!q) return all;
  let work = q;
  const groups: string[][] = [];
  for (const phrase of PHRASE_GROUPS) {
    phrase.pattern.lastIndex = 0;
    if (phrase.pattern.test(work)) {
      groups.push(phrase.variants);
      work = work.replace(phrase.pattern, " ");
    }
  }
  const rawTokens = work.split(/[^a-z0-9']+/).filter((t) => t.length >= 2);
  const meaningful = rawTokens.filter((t) => !STOPWORDS.has(t));
  const tokens = meaningful.length ? meaningful : rawTokens;
  for (const t of tokens) {
    const variants = TOKEN_VARIANTS[t] || [t];
    groups.push(Array.from(new Set(variants)));
  }
  if (!groups.length) return [];
  return all
    .map((c) => {
      const field = foldText(`${c.brand} ${c.name} ${c.category}`);
      const inci = foldText(c.ingredientsText);
      let score = 0;
      for (const variants of groups) {
        if (variants.some((v) => field.includes(v))) score += 1;
        else if (variants.some((v) => inci.includes(v))) score += 0.45;
        else return { c, score: 0 };
      }
      return { c, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.c);
}

export interface LookupResponse {
  found: boolean;
  candidate?: CatalogCandidate;
  reason?: "no_ingredients" | "not_found";
  name?: string;
  brand?: string;
  error?: string;
}

export async function lookupBarcodeRemote(code: string): Promise<LookupResponse> {
  let res: Response;
  try {
    res = await fetch(`/api/products/lookup?code=${encodeURIComponent(code)}`, { cache: "no-store" });
  } catch {
    return { found: false, error: "Couldn't reach the lookup service. Check your connection — or enter the product manually." };
  }
  let body: any = null;
  try {
    body = await res.json();
  } catch {
    /* ignore */
  }
  if (!res.ok) {
    return { found: false, error: body?.error || "Product lookup failed. Try again or enter the product manually." };
  }
  if (body.found) return { found: true, candidate: body.candidate as CatalogCandidate };
  return { found: false, reason: body.reason, name: body.name, brand: body.brand };
}

export async function searchRemote(query: string): Promise<{ candidates: CatalogCandidate[]; error?: string }> {
  try {
    const res = await fetch(`/api/products/search?q=${encodeURIComponent(query)}`, { cache: "no-store" });
    const body = await res.json().catch(() => null);
    if (!res.ok) return { candidates: [], error: body?.error || "Online search is unavailable right now." };
    return { candidates: (body.candidates || []) as CatalogCandidate[] };
  } catch {
    return { candidates: [], error: "Couldn't reach the online product search. Showing offline matches instead." };
  }
}

export function candidateToProduct(
  c: CatalogCandidate,
  source: ProductSource = "lookup",
  overrides: Partial<Product> = {},
): Product {
  const now = Date.now();
  const id = c.code && c.source !== "manual" ? `obf-${c.code}` : `p-${now.toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  return {
    id,
    name: c.name,
    brand: c.brand,
    barcode: c.code || undefined,
    category: c.category,
    ingredientsText: c.ingredientsText,
    source,
    imageUrl: c.imageUrl,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

export function cleanIngredientsInput(text: string): string {
  return text
    .replace(/\r/g, "\n")
    .replace(/^[\s\S]*?ingredients?\s*[:\-–]\s*/i, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n+/g, " ")
    .trim();
}

export function looksLikeIngredients(text: string): boolean {
  const t = cleanIngredientsInput(text);
  if (t.length < 12) return false;
  return t.includes(",") || t.split(/\s+/).length >= 4;
}

export function candidateAnalysis(c: CatalogCandidate, ctx: { skinType?: string; concerns?: string[] }) {
  return analyzeProduct(c.ingredientsText, ctx as any);
}

export function manualCandidate(input: {
  name: string;
  brand?: string;
  category?: ProductCategory;
  ingredientsText: string;
  barcode?: string;
  imageUrl?: string;
}): CatalogCandidate {
  const ingredientsText = cleanIngredientsInput(input.ingredientsText);
  return {
    code: input.barcode?.replace(/\D/g, "") || "",
    name: input.name.trim(),
    brand: input.brand?.trim() || "My product",
    category: input.category || inferCategory(input.name, ingredientsText),
    ingredientsText,
    imageUrl: input.imageUrl,
    source: "manual",
  };
}

export function sourceLabel(source: ProductSource): string {
  switch (source) {
    case "catalog":
      return "Starter catalogue";
    case "lookup":
      return "Open Beauty Facts";
    case "ocr":
      return "Scanned label";
    default:
      return "Added manually";
  }
}

export function categoryLabel(c: ProductCategory): string {
  return CATEGORY_LABELS[c] || "Product";
}
