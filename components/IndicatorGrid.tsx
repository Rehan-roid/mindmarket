"use client";

import type { IndicatorSet } from "@/lib/types";
import { fmtNum, fmtPct } from "@/lib/format";

export default function IndicatorGrid({ ind }: { ind: IndicatorSet }) {
  const rows: { label: string; value: string; meaning: string; tone?: "up" | "down" | "neutral" }[] = [
    {
      label: "SMA 20",
      value: ind.sma20 != null ? fmtNum(ind.sma20) : "—",
      meaning: "20-day average — short-term trend line",
      tone: ind.sma20 != null ? "neutral" : "neutral",
    },
    {
      label: "SMA 50",
      value: ind.sma50 != null ? fmtNum(ind.sma50) : "—",
      meaning: "50-day average — medium-term trend line",
    },
    {
      label: "EMA 12 / 26",
      value: ind.ema12 != null && ind.ema26 != null ? `${fmtNum(ind.ema12)} / ${fmtNum(ind.ema26)}` : "—",
      meaning: "Fast/slow averages behind the MACD",
    },
    {
      label: "RSI 14",
      value: ind.rsi14 != null ? fmtNum(ind.rsi14, 1) : "—",
      meaning:
        ind.rsi14 == null
          ? "Relative strength index"
          : ind.rsi14 > 70
          ? "Overbought — pullback risk"
          : ind.rsi14 < 30
          ? "Oversold — bounce potential"
          : "Neutral momentum zone",
      tone: ind.rsi14 != null ? (ind.rsi14 > 70 ? "down" : ind.rsi14 < 30 ? "up" : "neutral") : "neutral",
    },
    {
      label: "MACD",
      value: ind.macd != null ? fmtNum(ind.macd) : "—",
      meaning:
        ind.macd != null && ind.macdSignal != null
          ? ind.macd > ind.macdSignal
            ? "Above signal — bullish momentum"
            : "Below signal — bearish momentum"
          : "Momentum indicator",
      tone: ind.macd != null && ind.macdSignal != null ? (ind.macd > ind.macdSignal ? "up" : "down") : "neutral",
    },
    {
      label: "Momentum 5d",
      value: ind.momentum5 != null ? fmtPct(ind.momentum5 * 100, 1) : "—",
      meaning: "5-day price change — short momentum",
      tone: ind.momentum5 != null ? (ind.momentum5 >= 0 ? "up" : "down") : "neutral",
    },
    {
      label: "Momentum 20d",
      value: ind.momentum20 != null ? fmtPct(ind.momentum20 * 100, 1) : "—",
      meaning: "20-day price change — medium momentum",
      tone: ind.momentum20 != null ? (ind.momentum20 >= 0 ? "up" : "down") : "neutral",
    },
    {
      label: "Volatility",
      value: ind.vol20 != null ? fmtPct(ind.vol20 * 100, 1) : "—",
      meaning: "Annualised volatility of daily returns",
    },
    {
      label: "ATR 14",
      value: ind.atr14 != null ? fmtNum(ind.atr14) : "—",
      meaning: "Average true range — typical daily move",
    },
    {
      label: "52-week range",
      value:
        ind.high52 != null && ind.low52 != null ? `${fmtNum(ind.low52)} – ${fmtNum(ind.high52)}` : "—",
      meaning: "Highest and lowest close over 52 weeks",
    },
  ];

  return (
    <div className="panel p-6">
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal/15 text-teal">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M4 20V10M10 20V4M16 20v-7M22 20V6" />
          </svg>
        </span>
        <div>
          <div className="font-display text-[15px] font-semibold text-bright">Technical Indicators</div>
          <div className="text-[11px] text-mute">plain-language read on every value</div>
        </div>
      </div>
      <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center justify-between gap-3 rounded-xl bg-navy-3/70 px-3.5 py-3">
            <div className="min-w-0">
              <div className="text-[11px] font-bold tracking-wide text-mute">{r.label}</div>
              <div className="truncate text-[11.5px] text-soft/80">{r.meaning}</div>
            </div>
            <div
              className={`shrink-0 font-display text-[15px] font-semibold ${
                r.tone === "up" ? "text-up" : r.tone === "down" ? "text-down" : "text-bright"
              }`}
            >
              {r.value}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
