import { NextRequest, NextResponse } from "next/server";
import { buildQuote } from "@/lib/yahoo";

export async function GET(req: NextRequest) {
  const raw = req.nextUrl.searchParams.get("symbols") || "";
  const symbols = raw
    .split(",")
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean)
    .slice(0, 30);
  if (symbols.length === 0) return NextResponse.json([]);
  const quotes = await Promise.all(symbols.map((s) => buildQuote(s)));
  return NextResponse.json(quotes);
}
