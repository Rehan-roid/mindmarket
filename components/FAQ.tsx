"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const FAQS = [
  {
    q: "Is this real stock data?",
    a: "Yes — prices, candles and search results come live from public market data feeds (NSE/BSE and US exchanges). If the feed is unreachable, the demo gracefully falls back to clearly-labelled synthetic data so the experience never breaks.",
  },
  {
    q: "How does the ML prediction actually work?",
    a: "Every forecast is built from three transparent pieces: technical indicators (moving averages, RSI, MACD, momentum), a linear-regression model on the stock's own log-price history, and a weighted ensemble vote that explains itself. Every prediction shows its confidence, its backtest hit-rate and the exact reasons — nothing is hidden inside a black box.",
  },
  {
    q: "What is the backtest hit rate?",
    a: "For each stock we run a walk-forward backtest: train on 30 days, predict the next day, slide forward, repeat over the whole history. The hit rate, average error and profit factor are shown on every stock page so you can judge how honest the model is for that specific stock.",
  },
  {
    q: "Is this investment advice?",
    a: "No. MarketMind is a research and learning tool. Forecasts are statistical models on price history, not recommendations. Always do your own research and consult a SEBI-registered advisor before investing.",
  },
  {
    q: "Can it analyse Indian stocks?",
    a: "Yes — it's built for Indian markets first: Reliance, TCS, HDFC Bank, Infosys and the full NSE/BSE universe (use the .NS / .BO suffix), alongside major US stocks like NVDA, AAPL and TSLA.",
  },
];

export default function FAQ() {
  const [open, setOpen] = useState(1);
  return (
    <div className="mx-auto max-w-3xl space-y-3">
      {FAQS.map((f, i) => {
        const isOpen = open === i;
        return (
          <div key={i} className={`dark-row overflow-hidden rounded-2xl border bg-navy-2/50 transition-colors ${isOpen ? "border-teal/40" : ""}`}>
            <button
              onClick={() => setOpen(isOpen ? -1 : i)}
              className="flex w-full items-center justify-between gap-4 px-6 py-4.5 text-left"
              aria-expanded={isOpen}
            >
              <span className="font-display text-[15px] font-medium text-bright">{f.q}</span>
              <motion.span
                animate={{ rotate: isOpen ? 45 : 0 }}
                transition={{ duration: 0.2 }}
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-lg ${isOpen ? "bg-teal text-teal-ink" : "bg-white/5 text-soft"}`}
              >
                +
              </motion.span>
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                >
                  <p className="px-6 pb-5 text-[13.5px] leading-relaxed text-soft">{f.a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
