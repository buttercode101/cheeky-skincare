import { inferCategory } from "./ingredients";
import type { ProductCategory } from "./types";

/**
 * Open Beauty Facts (openbeautyfacts.org) adapter — server-side only.
 * ODbL licensed open data. We ask for a polite User-Agent and time out quickly;
 * if OBF is slow or down the API returns a structured error and the app falls
 * back to its offline starter catalogue + manual INCI entry.
 */

export const OBF_BASE = "https://world.openbeautyfacts.org";
const UA = process.env.OPEN_BEAUTY_FACTS_USER_AGENT || "CheekySkincare/1.0 (free skincare companion)";
const TIMEOUT_MS = 9000;

export interface CatalogCandidate {
  code: string;
  name: string;
  brand: string;
  quantity?: string;
  category: ProductCategory;
  ingredientsText: string;
  imageUrl?: string;
  categories?: string;
  source: "openbeautyfacts";
}

export class ObfError extends Error {
  status: number;
  constructor(message: string, status = 502) {
    super(message);
    this.status = status;
  }
}

function cleanText(s: unknown): string {
  return String(s || "")
    .replace(/\r/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n+/g, " ")
    .replace(/\s*,\s*/g, ", ")
    .replace(/^ingredients?\s*[:\-–]\s*/i, "")
    .trim();
}

function cleanIngredients(...candidates: unknown[]): string {
  let best = "";
  for (const c of candidates) {
    const t = cleanText(c);
    if (t.length > best.length && /[a-z]/i.test(t)) best = t;
  }
  // Truncate absurdly long entries to keep API payloads sane.
  return best.length > 3500 ? best.slice(0, 3500) : best;
}

function titleCase(s: string): string {
  return s
    .split(/\s+/)
    .map((w) => (w.length > 2 ? w[0].toUpperCase() + w.slice(1) : w))
    .join(" ");
}

export function mapObfProduct(p: any): CatalogCandidate | null {
  if (!p || typeof p !== "object") return null;
  const code = String(p.code || "").replace(/\D/g, "");
  if (!code) return null;
  const brand = cleanText(Array.isArray(p.brands) ? p.brands.join(", ") : p.brands).split(",")[0].trim();
  const rawName = cleanText(p.product_name_en || p.product_name || p.generic_name_en || p.generic_name);
  if (!rawName) return null;
  const ingredientsText = cleanIngredients(p.ingredients_text_en, p.ingredients_text);
  const categories = cleanText(Array.isArray(p.categories) ? p.categories.join(", ") : p.categories);
  const qty = cleanText(p.quantity || p.product_quantity);
  const name = rawName.length > 120 ? rawName.slice(0, 120) : rawName;
  return {
    code,
    name,
    brand: brand || "Unknown brand",
    quantity: qty || undefined,
    category: inferCategory(`${brand} ${name} ${categories}`, ingredientsText, categories),
    ingredientsText,
    imageUrl: typeof p.image_url === "string" && /^https:\/\//.test(p.image_url) ? p.image_url : undefined,
    categories: categories || undefined,
    source: "openbeautyfacts",
  };
}

async function obfFetch(url: string): Promise<any> {
  let res: Response;
  try {
    res = await fetch(url, {
      headers: { "User-Agent": UA, Accept: "application/json" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
  } catch (err) {
    const name = (err as Error)?.name || "";
    if (name === "TimeoutError" || name === "AbortError") {
      throw new ObfError("The open product database took too long to answer. You can paste the ingredient list instead.", 504);
    }
    throw new ObfError("Couldn't reach the open product database. Check your connection or paste the ingredient list.", 502);
  }
  if (res.status === 404) return null;
  if (!res.ok) {
    throw new ObfError(`The open product database is having a moment (${res.status}). Try again shortly or paste the ingredient list.`, 502);
  }
  try {
    return await res.json();
  } catch {
    throw new ObfError("The open product database sent back something odd. Try again or paste the ingredient list.", 502);
  }
}

export async function lookupBarcode(rawCode: string): Promise<
  | { found: true; candidate: CatalogCandidate }
  | { found: false; reason: "no_ingredients"; name?: string; brand?: string }
  | { found: false; reason: "not_found" }
> {
  const code = rawCode.replace(/\D/g, "");
  if (code.length < 6 || code.length > 14) {
    throw new ObfError("That doesn't look like a barcode. Enter the 8–13 digits under the barcode.", 400);
  }
  const data = await obfFetch(`${OBF_BASE}/api/v2/product/${code}.json?fields=code,product_name,product_name_en,brands,ingredients_text,ingredients_text_en,categories,image_url,quantity,generic_name,generic_name_en`);
  if (!data || data.status === 0 || !data.product) return { found: false, reason: "not_found" };
  const candidate = mapObfProduct(data.product);
  if (!candidate) return { found: false, reason: "not_found" };
  if (candidate.ingredientsText.length < 12) {
    return { found: false, reason: "no_ingredients", name: candidate.name, brand: candidate.brand };
  }
  return { found: true, candidate };
}

export async function searchObf(query: string, limit = 12): Promise<CatalogCandidate[]> {
  const q = query.trim();
  if (q.length < 2) throw new ObfError("Type at least two characters to search.", 400);
  if (q.length > 80) throw new ObfError("That search is a bit long. Try a shorter product or brand name.", 400);
  const params = new URLSearchParams({
    search_terms: q,
    search_simple: "1",
    action: "process",
    json: "1",
    page_size: "24",
    fields: "code,product_name,product_name_en,brands,ingredients_text,ingredients_text_en,categories,image_url,quantity",
  });
  const data = await obfFetch(`${OBF_BASE}/cgi/search.pl?${params.toString()}`);
  const products: any[] = Array.isArray(data?.products) ? data.products : [];
  const seen = new Set<string>();
  const out: CatalogCandidate[] = [];
  for (const p of products) {
    const c = mapObfProduct(p);
    if (!c || c.ingredientsText.length < 12) continue;
    if (seen.has(c.code)) continue;
    seen.add(c.code);
    out.push(c);
    if (out.length >= limit) break;
  }
  return out;
}

export function titleCaseCategory(label: string): string {
  return titleCase(label);
}
