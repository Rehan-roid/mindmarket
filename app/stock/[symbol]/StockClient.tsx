"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import AreaChart from "@/components/AreaChart";
import PredictionPanel from "@/components/PredictionPanel";
import IndicatorGrid from "@/components/IndicatorGrid";
import { fetchChart, fetchQuotes } from "@/lib/yahoo";
import { predict, computeIndicators } from "@/lib/ml";
import { summarizePrediction } from "@/lib/assistant";
import { loadWatchlist, toggleWatchlist } from "@/lib/watchlist";
import { metaFor } from "@/lib/data";
import { fmtMoney, fmtPct, fmtNum } from "@/lib/format";
import type { Candle, Quote, Prediction, IndicatorSet } from "@/lib/types";

const RANGES = [
  { key: "1mo", label: "1M" },
  { key: "3mo", label: "3M" },
  { key: "6mo", label: "6M" },
  { key: "1y", label: "1Y" },
];

const RELATED = ["RELIANCE.NS", "TCS.NS", "INFY.NS", "HDFCBANK.NS", "NVDA", "AAPL", "MSFT", "TSLA"];

export default function StockClient({ symbol }: { symbol: string }) {
  const [candles, setCandles] = useState<Candle[]>([]);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [range, setRange] = useState("6mo");
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSaved(loadWatchlist().includes(symbol));
  }, [symbol]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    (async () => {
      const [c, q] = await Promise.all([fetchChart(symbol, range, "1d"), fetchQuotes([symbol])]);
      if (!alive) return;
      setCandles(c);
      setQuote(q[0] ?? null);
      setLoading(false);
    })();
    return () => {
      alive = false;
    };
  }, [symbol, range]);

  const meta = metaFor(symbol);
  const currency = quote?.currency ?? meta.currency;

  const prediction: Prediction | null = useMemo(() => (candles.length > 0 ? predict(candles) : null), [candles]);
  const indicators: IndicatorSet | null = useMemo(
    () => (candles.length > 0 ? computeIndicators(candles) : null),
    [candles]
  );
  const summary = useMemo(() => {
    if (!prediction || !indicators) return null;
    return summarizePrediction(prediction, indicators, currency, quote?.name ?? meta.name);
  }, [prediction, indicators, currency, quote, meta.name]);

  const up = (quote?.change ?? 0) >= 0;
  const price = quote?.price ?? (candles.length ? candles[candles.length - 1].c : meta.base);

  function onSave() {
    const next = toggleWatchlist(symbol);
    setSaved(next.includes(symbol));
  }

  return (
    <div className="container-x pb-24 pt-28">
      {/* header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="font-display text-3xl font-bold text-bright">{symbol}</h1>
            <span className="rounded-full bg-white/6 px-3 py-1 text-[12px] font-medium text-soft">{meta.exchange}</span>
            <span className={`rounded-full px-3 py-1 text-[12px] font-bold ${up ? "bg-emerald-400/12 text-up" : "bg-red-400/12 text-down"}`}>
              {up ? "▲" : "▼"} {fmtPct(quote?.changePct ?? 0)}
            </span>
          </div>
          <div className="mt-1 text-[14px] text-mute">{quote?.name ?? meta.name}</div>
        </div>
        <div className="flex items-center gap-2.5">
          <button onClick={onSave} className={`btn btn-sm ${saved ? "btn-teal" : "btn-ghost-dark"}`}>
            {saved ? "★ Saved" : "☆ Save to watchlist"}
          </button>
          <Link href="/compare" className="btn btn-ghost-dark btn-sm">
            Compare
          </Link>
        </div>
      </div>

      <div className="mt-4 flex items-end gap-3">
        <div className="font-display text-[44px] font-semibold leading-none text-bright">{fmtMoney(price, currency)}</div>
        <div className={`mb-1 text-[15px] font-semibold ${up ? "text-up" : "text-down"}`}>
          {up ? "▲" : "▼"} {fmtMoney(Math.abs(quote?.change ?? 0), currency)} today
        </div>
      </div>

      {/* chart */}
      <div className="panel mt-6 p-4 md:p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="pulse-dot h-2 w-2 rounded-full bg-teal" />
            <span className="text-[12px] font-semibold text-soft">Live price history</span>
          </div>
          <div className="flex gap-1 rounded-full bg-white/5 p-1">
            {RANGES.map((r) => (
              <button
                key={r.key}
                onClick={() => setRange(r.key)}
                className={`rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-colors ${
                  range === r.key ? "bg-teal text-teal-ink" : "text-soft hover:text-bright"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
        {loading ? (
          <div className="skeleton mt-4 h-[320px] w-full" />
        ) : candles.length > 0 ? (
          <div className="mt-4">
            <AreaChart candles={candles} forecast={prediction?.forecast5} height={320} />
            {prediction && (
              <div className="mt-2 flex items-center gap-2 text-[11.5px] text-mute">
                <span className="h-1.5 w-5 rounded-full bg-teal" /> price
                <span className="ml-3 h-0 w-5 border-t-2 border-dashed border-gold" /> ML forecast (next 5 sessions)
              </div>
            )}
          </div>
        ) : (
          <div className="mt-4 flex h-[320px] items-center justify-center text-[13.5px] text-mute">
            No data available for {symbol} — try another symbol.
          </div>
        )}
      </div>

      {/* prediction + summary */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          {loading ? (
            <div className="skeleton h-[420px] w-full" />
          ) : prediction ? (
            <PredictionPanel pred={prediction} currency={currency} />
          ) : (
            <div className="panel flex h-[200px] items-center justify-center text-[13.5px] text-mute">
              Not enough history to build a forecast yet.
            </div>
          )}

          {indicators && <IndicatorGrid ind={indicators} />}
        </div>

        {/* AI summary */}
        <div className="space-y-6">
          {summary && (
            <div className="panel p-6">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal/15 text-teal">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
                  </svg>
                </span>
                <div>
                  <div className="font-display text-[15px] font-semibold text-bright">AI Research Summary</div>
                  <div className="text-[11px] text-mute">generated from this stock's live model</div>
                </div>
              </div>
              <p className="mt-4 text-[13.5px] font-medium leading-relaxed text-bright">{summary.headline}</p>
              <ul className="mt-3.5 space-y-2.5">
                {summary.bullets.map((b, i) => (
                  <li key={i} className="flex gap-2.5 text-[12.5px] leading-relaxed text-soft">
                    <span className={`mt-1 h-1.5 w-1.5 shrink-0 rounded-full ${summary.tone === "up" ? "bg-up" : summary.tone === "down" ? "bg-down" : "bg-soft"}`} />
                    {b}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="panel p-6">
            <div className="font-display text-[15px] font-semibold text-bright">Quick stats</div>
            <div className="mt-4 space-y-3 text-[13px]">
              {[
                ["3-day move", prediction ? fmtPct(prediction.trend3d * 100) : "—"],
                ["1-week move", prediction ? fmtPct(prediction.trend1w * 100) : "—"],
                ["1-month move", prediction ? fmtPct(prediction.trend1m * 100) : "—"],
                ["52w high", indicators?.high52 != null ? fmtNum(indicators.high52) : "—"],
                ["52w low", indicators?.low52 != null ? fmtNum(indicators.low52) : "—"],
                ["Volatility (ann.)", indicators?.vol20 != null ? fmtPct(indicators.vol20 * 100) : "—"],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between border-b border-hair pb-2.5 last:border-0 last:pb-0">
                  <span className="text-mute">{k}</span>
                  <span className="font-semibold text-bright">{v}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="panel p-6">
            <div className="font-display text-[15px] font-semibold text-bright">Explore more</div>
            <div className="mt-3 flex flex-wrap gap-2">
              {RELATED.filter((s) => s !== symbol)
                .slice(0, 6)
                .map((s) => (
                  <Link key={s} href={`/stock/${encodeURIComponent(s)}`} className="rounded-full border border-hair bg-white/[0.03] px-3.5 py-1.5 text-[12.5px] font-medium text-soft transition-colors hover:border-teal/50 hover:text-bright">
                    {s}
                  </Link>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
