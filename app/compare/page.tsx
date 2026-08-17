"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { fetchChart, fetchQuotes } from "@/lib/yahoo";
import { predict } from "@/lib/ml";
import { metaFor } from "@/lib/data";
import { fmtMoney, fmtPct } from "@/lib/format";
import type { Candle, Quote, Prediction } from "@/lib/types";

const PRESETS = [
  ["RELIANCE.NS", "TCS.NS"],
  ["NVDA", "AAPL"],
  ["TCS.NS", "INFY.NS"],
  ["SBIN.NS", "HDFCBANK.NS"],
];

export default function ComparePage() {
  const [symbols, setSymbols] = useState<string[]>(["RELIANCE.NS", "TCS.NS"]);
  const [quotes, setQuotes] = useState<Record<string, Quote>>({});
  const [series, setSeries] = useState<Record<string, Candle[]>>({});
  const [loading, setLoading] = useState(false);
  const [input, setInput] = useState("");

  useEffect(() => {
    let alive = true;
    setLoading(true);
    (async () => {
      const uniq = [...new Set(symbols.filter(Boolean))];
      if (uniq.length === 0) {
        setLoading(false);
        return;
      }
      const [cs, qs] = await Promise.all([Promise.all(uniq.map((s) => fetchChart(s, "1y", "1d"))), fetchQuotes(uniq)]);
      if (!alive) return;
      const cmap: Record<string, Candle[]> = {};
      const qmap: Record<string, Quote> = {};
      uniq.forEach((s, i) => (cmap[s] = cs[i]));
      qs.forEach((q) => (qmap[q.symbol] = q));
      setSeries(cmap);
      setQuotes(qmap);
      setLoading(false);
    })();
    return () => {
      alive = false;
    };
  }, [symbols]);

  const predictions = useMemo(() => {
    const out: Record<string, Prediction | null> = {};
    for (const s of Object.keys(series)) out[s] = predict(series[s]);
    return out;
  }, [series]);

  function addSymbol() {
    const v = input.trim().toUpperCase();
    if (!v || symbols.includes(v)) return;
    setSymbols((cur) => [...cur, v].slice(0, 4));
    setInput("");
  }

  // normalized overlay chart
  const chart = useMemo(() => {
    const keys = Object.keys(series).filter((s) => series[s].length > 0);
    if (keys.length === 0) return null;
    const W = 900;
    const H = 340;
    const padL = 10;
    const padR = 10;
    const padT = 14;
    const padB = 22;
    const len = Math.max(...keys.map((k) => series[k].length));
    const norm: Record<string, number[]> = {};
    let min = Infinity;
    let max = -Infinity;
    for (const k of keys) {
      const closes = series[k].map((c) => c.c);
      const base = closes[0];
      const n = closes.map((c) => c / base);
      norm[k] = n;
      for (const v of n) {
        if (v < min) min = v;
        if (v > max) max = v;
      }
    }
    const span = max - min || 1;
    const xf = (i: number) => padL + (i / Math.max(1, len - 1)) * (W - padL - padR);
    const yf = (v: number) => padT + (1 - (v - min) / span) * (H - padT - padB);
    const colors = ["#2DD4BF", "#FBBF24", "#818CF8", "#F472B6"];
    return { W, H, keys, norm, xf, yf, colors, padL, padR, padT, padB };
  }, [series]);

  return (
    <div className="container-x pb-24 pt-28">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <div className="kicker">Side by side</div>
          <h1 className="h-display mt-2 text-3xl md:text-4xl">Compare stocks.</h1>
          <p className="mt-2 max-w-lg text-[13.5px] text-soft">
            Normalised 1-year overlay so moves are comparable regardless of price level — plus each stock's ML forecast.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button key={p.join()} onClick={() => setSymbols(p)} className="rounded-full border border-hair px-3.5 py-1.5 text-[12px] font-medium text-soft transition-colors hover:border-teal/50 hover:text-bright">
              {p[0].replace(".NS", "")} vs {p[1].replace(".NS", "")}
            </button>
          ))}
        </div>
      </div>

      {/* symbol chips */}
      <div className="mt-6 flex flex-wrap items-center gap-2.5">
        {symbols.map((s) => (
          <span key={s} className="flex items-center gap-2 rounded-full bg-teal/10 px-4 py-2 text-[13px] font-semibold text-teal">
            {s}
            <button onClick={() => setSymbols((cur) => cur.filter((x) => x !== s))} className="text-teal/60 hover:text-teal">
              ✕
            </button>
          </span>
        ))}
        <div className="flex items-center gap-1.5">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addSymbol()}
            placeholder="Add symbol (e.g. INFY.NS)"
            className="field w-48 !py-2 text-[13px]"
          />
          <button onClick={addSymbol} className="btn btn-teal btn-sm">
            Add
          </button>
        </div>
      </div>

      {/* chart */}
      <div className="panel mt-6 p-5">
        {loading ? (
          <div className="skeleton h-[340px] w-full" />
        ) : chart ? (
          <>
            <svg viewBox={`0 0 ${chart.W} ${chart.H}`} className="w-full">
              {[0, 1, 2, 3].map((g) => {
                const gy = chart.padT + (g / 3) * (chart.H - chart.padT - chart.padB);
                return (
                  <line key={g} x1={chart.padL} x2={chart.W - chart.padR} y1={gy} y2={gy} stroke="rgba(255,255,255,0.06)" />
                );
              })}
              {chart.keys.map((k, i) => {
                const d = chart.norm[k]
                  .map((v, j) => `${j === 0 ? "M" : "L"}${chart.xf(j).toFixed(1)},${chart.yf(v).toFixed(1)}`)
                  .join(" ");
                const last = chart.norm[k][chart.norm[k].length - 1];
                return (
                  <g key={k}>
                    <path d={d} fill="none" stroke={chart.colors[i % chart.colors.length]} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
                    <circle cx={chart.xf(chart.norm[k].length - 1)} cy={chart.yf(last)} r="4" fill={chart.colors[i % chart.colors.length]} />
                    <text x={chart.W - chart.padR} y={chart.yf(last) - 8} textAnchor="end" fontSize="11" fontWeight="700" fill={chart.colors[i % chart.colors.length]}>
                      {k.replace(".NS", "")} · {(last - 1) * 100 >= 0 ? "+" : ""}{((last - 1) * 100).toFixed(1)}%
                    </text>
                  </g>
                );
              })}
            </svg>
            <div className="mt-3 flex items-center gap-4 text-[11.5px] text-mute">
              <span>Normalised to 100% at start of 1 year</span>
            </div>
          </>
        ) : (
          <div className="flex h-[340px] items-center justify-center text-mute">Add symbols to compare.</div>
        )}
      </div>

      {/* stat table */}
      <div className="panel mt-6 overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-[13px]">
          <thead>
            <tr className="border-b border-hair text-[11px] uppercase tracking-wider text-mute">
              <th className="px-5 py-3.5">Stock</th>
              <th className="px-5 py-3.5">Price</th>
              <th className="px-5 py-3.5">Today</th>
              <th className="px-5 py-3.5">1-month</th>
              <th className="px-5 py-3.5">Forecast</th>
              <th className="px-5 py-3.5">Model hit rate</th>
              <th className="px-5 py-3.5"></th>
            </tr>
          </thead>
          <tbody>
            {Object.keys(series).map((s) => {
              const q = quotes[s];
              const p = predictions[s];
              const m = metaFor(s);
              const up = (q?.changePct ?? 0) >= 0;
              return (
                <tr key={s} className="border-b border-hair last:border-0 hover:bg-white/[0.02]">
                  <td className="px-5 py-3.5">
                    <Link href={`/stock/${encodeURIComponent(s)}`} className="font-semibold text-bright hover:text-teal">
                      {s}
                    </Link>
                    <div className="text-[11.5px] text-mute">{m.name}</div>
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-bright">{q ? fmtMoney(q.price, q.currency) : "—"}</td>
                  <td className={`px-5 py-3.5 font-semibold ${up ? "text-up" : "text-down"}`}>{q ? fmtPct(q.changePct) : "—"}</td>
                  <td className="px-5 py-3.5 text-soft">
                    {p ? (p.trend1m >= 0 ? "▲ " : "▼ ") + fmtPct(Math.abs(p.trend1m * 100)) : "—"}
                  </td>
                  <td className={`px-5 py-3.5 font-semibold ${p ? (p.direction === "up" ? "text-up" : p.direction === "down" ? "text-down" : "text-soft") : "text-mute"}`}>
                    {p ? `${p.nextChangePct >= 0 ? "+" : ""}${p.nextChangePct.toFixed(1)}%` : "—"}
                  </td>
                  <td className="px-5 py-3.5 text-soft">{p ? Math.round(p.backtest.hitRate * 100) + "%" : "—"}</td>
                  <td className="px-5 py-3.5">
                    <Link href={`/stock/${encodeURIComponent(s)}`} className="text-teal font-semibold hover:underline">
                      Open ↗
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
