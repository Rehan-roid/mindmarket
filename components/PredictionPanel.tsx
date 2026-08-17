"use client";

import type { Prediction } from "@/lib/types";
import { fmtMoney, fmtPct } from "@/lib/format";

export default function PredictionPanel({ pred, currency }: { pred: Prediction; currency: string }) {
  const up = pred.direction === "up";
  const flat = pred.direction === "flat";
  const dirColor = flat ? "text-soft" : up ? "text-up" : "text-down";
  const dirLabel = flat ? "FLAT" : up ? "BULLISH" : "BEARISH";

  return (
    <div className="panel overflow-hidden">
      <div className="flex items-center justify-between border-b border-hair px-6 py-4">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal/15 text-teal">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" />
            </svg>
          </span>
          <div>
            <div className="font-display text-[15px] font-semibold text-bright">ML Forecast</div>
            <div className="text-[11px] text-mute">next session · statistical model</div>
          </div>
        </div>
        <span className={`rounded-full px-3 py-1 text-[11.5px] font-bold tracking-wide ${flat ? "bg-white/10 text-soft" : up ? "bg-emerald-400/12 text-up" : "bg-red-400/12 text-down"}`}>
          {dirLabel}
        </span>
      </div>

      <div className="grid gap-6 p-6 md:grid-cols-[1.15fr_1fr]">
        {/* left: headline forecast */}
        <div>
          <div className="flex items-end gap-3">
            <div>
              <div className="text-[11.5px] text-mute">Predicted close</div>
              <div className={`font-display text-[40px] leading-none font-semibold ${flat ? "text-bright" : up ? "text-up" : "text-down"}`}>
                {fmtMoney(pred.nextClose, currency)}
              </div>
            </div>
            <div className={`mb-1.5 rounded-full px-2.5 py-1 text-[12px] font-bold ${up ? "bg-emerald-400/12 text-up" : "bg-red-400/12 text-down"}`}>
              {fmtPct(pred.nextChangePct)}
            </div>
          </div>
          <div className="mt-3 text-[12.5px] text-mute">
            Expected range {fmtMoney(pred.nextLow, currency)} – {fmtMoney(pred.nextHigh, currency)} · today{" "}
            <span className="text-bright">{fmtMoney(pred.price, currency)}</span>
          </div>

          {/* confidence */}
          <div className="mt-5">
            <div className="flex items-center justify-between text-[12px]">
              <span className="text-mute">Model confidence</span>
              <span className="font-semibold text-bright">{Math.round(pred.confidence * 100)}%</span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/8">
              <div
                className={`h-full rounded-full ${flat ? "bg-soft" : up ? "bg-up" : "bg-down"}`}
                style={{ width: `${Math.round(pred.confidence * 100)}%` }}
              />
            </div>
          </div>

          {/* 5-day outlook */}
          <div className="mt-5">
            <div className="text-[12px] font-semibold text-soft">5-day outlook</div>
            <div className="mt-2 flex items-end gap-2">
              {pred.forecast5.map((f, i) => {
                const hgt = 22 + (f.value / pred.price - 1) * 900;
                const upBar = f.value >= pred.price;
                return (
                  <div key={i} className="flex flex-1 flex-col items-center gap-1">
                    <div className={`w-full rounded-t-md ${upBar ? "bg-up/70" : "bg-down/70"}`} style={{ height: `${Math.min(64, Math.max(14, hgt))}px` }} />
                    <div className="text-[10px] text-mute">{f.date}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* right: backtest + drivers */}
        <div className="space-y-5">
          <div>
            <div className="text-[12px] font-semibold text-soft">Walk-forward backtest <span className="font-normal text-mute">· no lookahead</span></div>
            <div className="mt-2.5 grid grid-cols-2 gap-2.5">
              <div className="rounded-xl bg-navy-3/80 p-3">
                <div className="font-display text-xl font-semibold text-teal">{Math.round(pred.backtest.hitRate * 100)}%</div>
                <div className="text-[11px] text-mute">direction hit rate</div>
              </div>
              <div className="rounded-xl bg-navy-3/80 p-3">
                <div className="font-display text-xl font-semibold text-bright">{pred.backtest.samples}</div>
                <div className="text-[11px] text-mute">samples tested</div>
              </div>
              <div className="rounded-xl bg-navy-3/80 p-3">
                <div className="font-display text-xl font-semibold text-bright">{pred.backtest.avgErrorPct.toFixed(1)}%</div>
                <div className="text-[11px] text-mute">avg price error</div>
              </div>
              <div className="rounded-xl bg-navy-3/80 p-3">
                <div className="font-display text-xl font-semibold text-bright">{pred.backtest.profitFactor.toFixed(2)}×</div>
                <div className="text-[11px] text-mute">strategy factor</div>
              </div>
            </div>
          </div>

          <div>
            <div className="text-[12px] font-semibold text-soft">Why this call — top drivers</div>
            <div className="mt-2.5 space-y-2">
              {pred.drivers.map((d) => (
                <div key={d.name} className="flex items-start gap-2.5 rounded-lg bg-navy-3/70 px-3 py-2.5">
                  <span className={`mt-1 h-1.5 w-1.5 shrink-0 rounded-full ${d.direction === "up" ? "bg-up" : "bg-down"}`} />
                  <div>
                    <div className="text-[12.5px] font-medium text-bright">{d.name}</div>
                    <div className="text-[11.5px] text-mute">{d.reason}</div>
                  </div>
                </div>
              ))}
              {pred.drivers.length === 0 && (
                <div className="rounded-lg bg-navy-3/70 px-3 py-2.5 text-[12.5px] text-mute">Signals are mixed — no strong driver right now.</div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-hair bg-navy-3/40 px-6 py-3 text-[11px] leading-relaxed text-mute">
        {pred.disclaimer}
      </div>
    </div>
  );
}
