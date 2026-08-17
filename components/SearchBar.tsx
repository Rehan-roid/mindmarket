"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { searchStocks } from "@/lib/yahoo";
import type { SearchResult } from "@/lib/types";

const CHIPS = ["Predict Reliance", "NVIDIA vs Apple", "Top Nifty stocks", "What is RSI?"];

export default function SearchBar({ big = false }: { big?: boolean }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onQuery(text: string) {
    setQ(text);
    const t = text.trim();
    if (t.length < 2) {
      setResults([]);
      return;
    }
    setLoading(true);
    const r = await searchStocks(t);
    setResults(r);
    setOpen(true);
    setLoading(false);
  }

  function go(symbol: string) {
    setOpen(false);
    router.push(`/stock/${encodeURIComponent(symbol)}`);
  }

  function submit() {
    const t = q.trim();
    if (!t) return;
    if (results.length > 0) {
      go(results[0].symbol);
    } else {
      router.push(`/stock/${encodeURIComponent(t.toUpperCase().replace(/\s+/g, ""))}`);
    }
  }

  return (
    <div className={`relative ${big ? "w-full max-w-2xl" : "w-full"}`}>
      <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-5 py-3.5 backdrop-blur-xl transition-colors focus-within:border-teal/60">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-mute shrink-0">
          <path d="M21 21l-4.35-4.35M17 10.5a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0z" />
        </svg>
        <input
          value={q}
          onChange={(e) => onQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder="Ask anything — try “predict Reliance” or a symbol…"
          className="w-full bg-transparent text-[15px] text-bright placeholder:text-mute outline-none"
        />
        <button onClick={submit} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal text-teal-ink transition-transform hover:scale-105">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 19V5M5 12l7-7 7 7" />
          </svg>
        </button>
      </div>

      {open && results.length > 0 && (
        <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-40 overflow-hidden rounded-2xl border border-white/12 bg-navy-3 shadow-2xl shadow-black/50">
          {results.map((r) => (
            <button
              key={r.symbol}
              onClick={() => go(r.symbol)}
              className="flex w-full items-center justify-between gap-3 px-5 py-3 text-left transition-colors hover:bg-white/5"
            >
              <div className="min-w-0">
                <div className="font-display font-semibold text-[14px] text-bright">{r.symbol}</div>
                <div className="truncate text-[12.5px] text-mute">{r.name}</div>
              </div>
              <span className="shrink-0 rounded-full bg-white/5 px-2.5 py-1 text-[11px] font-medium text-soft">
                {r.exchange || r.type}
              </span>
            </button>
          ))}
          {loading && <div className="px-5 py-3 text-[12.5px] text-mute">Searching…</div>}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {CHIPS.map((c) => (
          <button
            key={c}
            onClick={() => onQuery(c)}
            className="rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 text-[12.5px] font-medium text-soft transition-colors hover:border-teal/50 hover:text-bright"
          >
            {c}
          </button>
        ))}
      </div>
    </div>
  );
}
