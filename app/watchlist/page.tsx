"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import StockCard from "@/components/StockCard";
import { loadWatchlist, toggleWatchlist } from "@/lib/watchlist";
import { fetchQuotes } from "@/lib/yahoo";
import { FEATURED } from "@/lib/data";
import type { Quote } from "@/lib/types";

export default function WatchlistPage() {
  const [saved, setSaved] = useState<string[]>([]);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const list = loadWatchlist();
    setSaved(list);
    if (list.length === 0) {
      setLoading(false);
      return;
    }
    let alive = true;
    (async () => {
      const qs = await fetchQuotes(list);
      if (alive) {
        setQuotes(qs);
        setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  function remove(sym: string) {
    const next = toggleWatchlist(sym);
    setSaved(next);
    setQuotes((cur) => cur.filter((q) => q.symbol !== sym));
  }

  return (
    <div className="container-x pb-24 pt-28">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="kicker">Your list</div>
          <h1 className="h-display mt-2 text-3xl md:text-4xl">Watchlist.</h1>
          <p className="mt-2 text-[13.5px] text-soft">
            Saved on this device — live quotes, one click from each stock's full ML forecast.
          </p>
        </div>
        <Link href="/compare" className="btn btn-ghost-dark">Compare these ↗</Link>
      </div>

      {loading ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="skeleton h-[150px] rounded-2xl" />
          ))}
        </div>
      ) : saved.length === 0 ? (
        <div className="panel mt-8 flex flex-col items-center px-6 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-teal/12 text-2xl text-teal">☆</span>
          <h2 className="font-display mt-4 text-xl font-semibold text-bright">Nothing saved yet</h2>
          <p className="mt-2 max-w-sm text-[13.5px] text-mute">
            Open any stock in the lab and hit “Save to watchlist” — or start with a household name below.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {FEATURED.slice(0, 6).map((s) => (
              <Link key={s.symbol} href={`/stock/${encodeURIComponent(s.symbol)}`} className="rounded-full border border-hair px-3.5 py-1.5 text-[12.5px] font-medium text-soft hover:border-teal/50 hover:text-bright">
                {s.symbol.replace(".NS", "")}
              </Link>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {quotes.map((q) => (
            <div key={q.symbol} className="relative">
              <StockCard {...q} />
              <button
                onClick={() => remove(q.symbol)}
                className="absolute right-3 top-3 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-navy/80 text-[12px] text-mute backdrop-blur transition-colors hover:text-down"
                title="Remove"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
