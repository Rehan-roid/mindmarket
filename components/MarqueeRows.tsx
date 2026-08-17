"use client";

import { useEffect, useState } from "react";
import StockCard from "./StockCard";
import { fetchQuotes } from "@/lib/yahoo";
import { FEATURED } from "@/lib/data";
import type { Quote } from "@/lib/types";

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function MarqueeRows() {
  const [rows, setRows] = useState<Quote[][]>([[],[],[],[]]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      const qs = await fetchQuotes(FEATURED.map((s) => s.symbol));
      if (!alive) return;
      const filled = qs.length > 0 ? qs : FEATURED.map((s) => ({ symbol: s.symbol, name: s.name, price: s.base, change: 0, changePct: 0, currency: s.currency, spark: [] }));
      const shuffled = shuffle(filled);
      const rowSize = Math.ceil(shuffled.length / 4);
      const split: Quote[][] = [];
      for (let r = 0; r < 4; r++) split.push(shuffled.slice(r * rowSize, (r + 1) * rowSize));
      setRows(split);
      setLoading(false);
    })();
    return () => {
      alive = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-5">
        {[0, 1, 2, 3].map((r) => (
          <div key={r} className="flex gap-5 overflow-hidden">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="skeleton h-[104px] w-[240px] shrink-0 rounded-2xl" />
            ))}
          </div>
        ))}
      </div>
    );
  }

  const rowCls = ["", "rev", "", "rev"];
  const speedCls = ["", "marquee-slow", "marquee-fast", ""];

  return (
    <div className="relative" style={{ perspective: 1200 }}>
      <div className="cam-drift">
        <div className="space-y-5">
          {rows.map((row, r) => {
            if (row.length === 0) return null;
            const doubled = [...row, ...row];
            return (
              <div key={r} className="overflow-hidden" style={{ maskImage: "linear-gradient(90deg, transparent, black 8%, black 92%, transparent)" }}>
                <div className={`marquee-track ${rowCls[r]} ${speedCls[r]} gap-5`}>
                  {doubled.map((q, i) => (
                    <div key={q.symbol + i} className="w-[250px] shrink-0">
                      <StockCard symbol={q.symbol} name={q.name} price={q.price} change={q.change} changePct={q.changePct} currency={q.currency} spark={q.spark} compact />
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
