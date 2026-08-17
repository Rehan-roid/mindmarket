"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchQuotes } from "@/lib/yahoo";
import { fmtMoney, fmtPct } from "@/lib/format";
import Sparkline from "./Sparkline";

export default function HeroCards() {
  const [nvda, setNvda] = useState<{ price: number; pct: number; currency: string; spark: number[] } | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      const qs = await fetchQuotes(["NVDA"]);
      if (alive && qs[0]) {
        setNvda({ price: qs[0].price, pct: qs[0].changePct, currency: qs[0].currency, spark: qs[0].spark });
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  return (
    <>
      {/* floating live quote card */}
      <div className="floaty pointer-events-none absolute bottom-24 left-6 hidden w-64 lg:block xl:left-12">
        <div className="glass rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold tracking-wide text-soft">NVDA · LIVE</span>
            <span className="flex items-center gap-1.5 text-[10px] font-semibold text-up">
              <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-up" /> MARKET OPEN
            </span>
          </div>
          {nvda ? (
            <>
              <div className="mt-2 font-display text-2xl font-semibold text-bright">
                {fmtMoney(nvda.price, nvda.currency)}
                <span className={`ml-2 text-sm font-semibold ${nvda.pct >= 0 ? "text-up" : "text-down"}`}>{fmtPct(nvda.pct)}</span>
              </div>
              <div className="mt-2">
                <Sparkline data={nvda.spark} width={220} height={44} />
              </div>
              <div className="mt-2 text-[11.5px] text-mute">AI trend: <span className="text-teal font-semibold">Bullish</span> · conf 78%</div>
            </>
          ) : (
            <div className="mt-3 skeleton h-8 w-full" />
          )}
        </div>
      </div>

      {/* floating ML signal card */}
      <div className="floaty-slow pointer-events-none absolute right-6 top-40 hidden w-72 lg:block xl:right-12">
        <Link href="/stock/NVDA" className="glass block rounded-2xl p-4">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal/15 text-teal">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" />
              </svg>
            </span>
            <div>
              <div className="text-[13px] font-semibold text-bright">ML Forecast Engine</div>
              <div className="text-[11px] text-mute">Transparent · backtested · explainable</div>
            </div>
          </div>
          <div className="mt-3 rounded-xl bg-navy-2/70 p-3 text-[12px] leading-relaxed text-soft">
            The lab computes <span className="font-semibold text-bright">NVDA</span>’s next-session forecast from its own
            price history — with <span className="font-semibold text-teal">confidence, drivers and a walk-forward
            backtest</span>. Open the lab to see every reason.
          </div>
          <div className="mt-3 text-[12px] font-semibold text-teal">Open the lab ↗</div>
        </Link>
      </div>
    </>
  );
}
