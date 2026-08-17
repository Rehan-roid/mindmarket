"use client";

import Link from "next/link";
import Sparkline from "./Sparkline";
import { fmtMoney, fmtPct } from "@/lib/format";

export default function StockCard({
  symbol,
  name,
  price,
  change,
  changePct,
  currency,
  spark,
  compact = false,
}: {
  symbol: string;
  name?: string;
  price: number;
  change: number;
  changePct: number;
  currency: string;
  spark: number[];
  compact?: boolean;
}) {
  const up = change >= 0;
  return (
    <Link
      href={`/stock/${encodeURIComponent(symbol)}`}
      className={`stock-card block rounded-2xl ${compact ? "p-3.5" : "p-5"} group`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="font-display font-semibold text-[15px] text-bright truncate">{symbol}</div>
          {!compact && name && <div className="text-[12px] text-mute truncate mt-0.5">{name}</div>}
        </div>
        <span
          className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
            up ? "bg-emerald-400/10 text-up" : "bg-red-400/10 text-down"
          }`}
        >
          {fmtPct(changePct)}
        </span>
      </div>
      <div className="mt-2.5 flex items-end justify-between gap-2">
        <div>
          <div className="font-display font-semibold text-lg text-bright">
            {fmtMoney(price, currency)}
          </div>
          <div className={`text-[12px] font-medium ${up ? "text-up" : "text-down"}`}>
            {up ? "▲" : "▼"} {fmtMoney(Math.abs(change), currency)} today
          </div>
        </div>
        <Sparkline data={spark} width={compact ? 72 : 96} height={compact ? 26 : 32} />
      </div>
    </Link>
  );
}
