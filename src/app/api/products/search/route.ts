import { NextRequest, NextResponse } from "next/server";
import { searchObf, ObfError } from "@/lib/obf";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") || "").trim();
  if (q.length < 2) {
    return NextResponse.json({ candidates: [], error: "Type at least two characters to search." }, { status: 400 });
  }
  try {
    const candidates = await searchObf(q);
    return NextResponse.json({ candidates, count: candidates.length });
  } catch (err) {
    if (err instanceof ObfError) {
      return NextResponse.json({ candidates: [], error: err.message }, { status: err.status });
    }
    console.error("product search error", err);
    return NextResponse.json({ candidates: [], error: "Online product search hit a snag. Try again or add the product manually." }, { status: 500 });
  }
}
