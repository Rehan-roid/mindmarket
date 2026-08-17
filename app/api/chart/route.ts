import { NextRequest, NextResponse } from "next/server";
import { fetchYahooChart } from "@/lib/yahoo";
import { syntheticSeries } from "@/lib/data";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const symbol = (sp.get("symbol") || "").trim().toUpperCase();
  const range = sp.get("range") || "1y";
  const interval = sp.get("interval") || "1d";
  if (!symbol) return NextResponse.json({ error: "symbol required" }, { status: 400 });
  try {
    const candles = await fetchYahooChart(symbol, range, interval);
    return NextResponse.json(candles);
  } catch {
    const days = range === "3mo" ? 66 : range === "6mo" ? 130 : range === "5d" ? 6 : range === "1mo" ? 22 : 260;
    return NextResponse.json(syntheticSeries(symbol, days));
  }
}
