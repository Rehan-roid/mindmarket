import { NextRequest, NextResponse } from "next/server";
import { yahooSearch } from "@/lib/yahoo";
import { FEATURED } from "@/lib/data";
import type { SearchResult } from "@/lib/types";

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") || "").trim();
  if (!q) return NextResponse.json([]);
  const lower = q.toLowerCase();
  // local curated matches first (they carry clean NSE names), then Yahoo's results
  const local = FEATURED.filter(
    (s) => s.symbol.toLowerCase().includes(lower) || s.name.toLowerCase().includes(lower)
  ).map((s) => ({
    symbol: s.symbol,
    name: s.name,
    exchange: s.exchange,
    type: "EQUITY" as const,
    currency: s.currency,
  }));
  let remote: SearchResult[] = [];
  try {
    const results = await yahooSearch(q);
    remote = results
      .filter((r) => !local.some((l) => l.symbol === r.symbol))
      .map((r) => ({
        symbol: r.symbol,
        name: r.name,
        exchange: r.exchange,
        type: r.type as string,
        currency: r.currency,
      }));
  } catch {
    /* local only */
  }
  return NextResponse.json([...local, ...remote].slice(0, 8));
}
