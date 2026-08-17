import type { Candle, Quote, SearchResult } from "./types";
import { syntheticSeries } from "./data";

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

/* ---------------- server-side fetchers (used by API routes) ---------------- */

export async function fetchYahooChart(
  symbol: string,
  range = "1y",
  interval = "1d"
): Promise<Candle[]> {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
    symbol
  )}?range=${range}&interval=${interval}&includePrePost=false&events=div%2Csplit`;
  const res = await fetch(url, { headers: { "User-Agent": UA }, cache: "no-store" });
  if (!res.ok) throw new Error(`yahoo ${res.status}`);
  const json = await res.json();
  const result = json?.chart?.result?.[0];
  if (!result) throw new Error("no chart result");
  const ts: number[] = result.timestamp ?? [];
  const q = result.indicators?.quote?.[0] ?? {};
  const opens: (number | null)[] = q.open ?? [];
  const highs: (number | null)[] = q.high ?? [];
  const lows: (number | null)[] = q.low ?? [];
  const closes: (number | null)[] = q.close ?? [];
  const vols: (number | null)[] = q.volume ?? [];
  const out: Candle[] = [];
  for (let i = 0; i < ts.length; i++) {
    const o = opens[i];
    const h = highs[i];
    const l = lows[i];
    const c = closes[i];
    const v = vols[i];
    if (o == null || h == null || l == null || c == null || v == null) continue;
    if (o <= 0 || h <= 0 || l <= 0 || c <= 0) continue;
    out.push({ t: ts[i] * 1000, o, h, l, c, v });
  }
  if (out.length === 0) throw new Error("empty chart");
  return out;
}

export async function yahooSearch(q: string): Promise<SearchResult[]> {
  const url = `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(
    q
  )}&quotesCount=8&newsCount=0&listsCount=0`;
  const res = await fetch(url, { headers: { "User-Agent": UA }, cache: "no-store" });
  if (!res.ok) throw new Error(`yahoo search ${res.status}`);
  const json = await res.json();
  const quotes: any[] = json?.quotes ?? [];
  return quotes
    .filter((x) => x?.symbol && (x.quoteType === "EQUITY" || x.quoteType === "ETF" || x.quoteType === "INDEX"))
    .map((x) => ({
      symbol: String(x.symbol),
      name: String(x.shortname || x.longname || x.symbol),
      exchange: String(x.exchange || ""),
      type: String(x.quoteType || "EQUITY"),
      currency: x.currency ? String(x.currency) : undefined,
    }))
    .slice(0, 8);
}

export async function buildQuote(symbol: string): Promise<Quote> {
  try {
    const candles = await fetchYahooChart(symbol, "1mo", "1d");
    const closes = candles.map((c) => c.c);
    const last = closes[closes.length - 1];
    const prev = closes[closes.length - 2];
    const spark = closes.slice(-24);
    const currency = isINR(symbol) ? "INR" : "USD";
    return {
      symbol,
      name: symbol.replace(".NS", "").replace(".BO", "").toUpperCase(),
      price: last,
      change: last - prev,
      changePct: (last / prev - 1) * 100,
      currency,
      spark,
    };
  } catch {
    // offline / blocked → deterministic fallback so the demo never breaks
    const candles = syntheticSeries(symbol, 30);
    const closes = candles.map((c) => c.c);
    const last = closes[closes.length - 1];
    const prev = closes[closes.length - 2];
    return {
      symbol,
      name: symbol.replace(".NS", "").replace(".BO", "").toUpperCase(),
      price: last,
      change: last - prev,
      changePct: (last / prev - 1) * 100,
      currency: isINR(symbol) ? "INR" : "USD",
      spark: closes.slice(-24),
    };
  }
}

function isINR(symbol: string): boolean {
  return symbol.endsWith(".NS") || symbol.endsWith(".BO") || symbol.startsWith("^NSEI") || symbol.startsWith("^BSESN");
}

/* ---------------- client helpers (browser → our API routes) ---------------- */

export async function fetchChart(symbol: string, range = "1y", interval = "1d"): Promise<Candle[]> {
  const res = await fetch(`/api/chart?symbol=${encodeURIComponent(symbol)}&range=${range}&interval=${interval}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`chart ${res.status}`);
  return res.json();
}

export async function fetchQuotes(symbols: string[]): Promise<Quote[]> {
  if (symbols.length === 0) return [];
  const res = await fetch(`/api/quotes?symbols=${encodeURIComponent(symbols.join(","))}`, { cache: "no-store" });
  if (!res.ok) return [];
  return res.json();
}

export async function searchStocks(q: string): Promise<SearchResult[]> {
  const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`, { cache: "no-store" });
  if (!res.ok) return [];
  return res.json();
}
