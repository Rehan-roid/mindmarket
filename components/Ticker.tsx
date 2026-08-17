"use client";

import { useEffect, useState } from "react";
import { fetchQuotes } from "@/lib/yahoo";
import { INDICES, FEATURED } from "@/lib/data";
import { fmtMoney, fmtPct } from "@/lib/format";

export default function Ticker() {
  const [items, setItems] = useState<{ symbol: string; price: number; pct: number; currency: string }[]>([]);

  useEffect(() => {
    let alive = true;
    (async () => {
      const syms = [...INDICES.map((i) => i.symbol), ...FEATURED.slice(0, 6).map((s) => s.symbol)];
      const qs = await fetchQuotes(syms);
      if (!alive) return;
      const mapped = qs.map((q) => ({ symbol: q.symbol, price: q.price, pct: q.changePct, currency: q.currency }));
      if (mapped.length > 0) setItems(mapped);
    })();
    return () => {
      alive = false;
    };
  }, []);

  if (items.length === 0) return <div className="h-9" />;
  const doubled = [...items, ...items];

  return (
    <div className="border-y border-hair bg-navy-2/60 py-2.5 overflow-hidden">
      <div className="marquee-track marquee-fast items-center gap-10 text-[12.5px]">
        {doubled.map((it, i) => (
          <span key={it.symbol + i} className="flex items-center gap-2 whitespace-nowrap">
            <span className="font-semibold text-soft">{it.symbol.replace("^", "").replace(".NS", "")}</span>
            <span className="font-medium text-bright">{fmtMoney(it.price, it.currency)}</span>
            <span className={it.pct >= 0 ? "text-up font-semibold" : "text-down font-semibold"}>{fmtPct(it.pct)}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
