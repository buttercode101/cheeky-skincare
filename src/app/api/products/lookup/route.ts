import { NextRequest, NextResponse } from "next/server";
import { lookupBarcode, ObfError } from "@/lib/obf";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code") || "";
  try {
    const result = await lookupBarcode(code);
    if (result.found) {
      return NextResponse.json({ found: true, candidate: result.candidate });
    }
    if (result.reason === "no_ingredients") {
      return NextResponse.json({ found: false, reason: result.reason, name: result.name, brand: result.brand });
    }
    return NextResponse.json({ found: false, reason: "not_found" });
  } catch (err) {
    if (err instanceof ObfError) {
      return NextResponse.json({ found: false, error: err.message }, { status: err.status });
    }
    console.error("product lookup error", err);
    return NextResponse.json({ found: false, error: "Product lookup hit a snag. Try again or add the product manually." }, { status: 500 });
  }
}
