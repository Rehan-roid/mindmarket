"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import SearchBar from "@/components/SearchBar";
import Ticker from "@/components/Ticker";
import MarqueeRows from "@/components/MarqueeRows";
import HeroCards from "@/components/HeroCards";
import Reveal from "@/components/Reveal";
import FAQ from "@/components/FAQ";
import StockCard from "@/components/StockCard";
import { fetchQuotes } from "@/lib/yahoo";
import type { Quote } from "@/lib/types";

const FEATURES = [
  {
    icon: "◈",
    title: "ML Price Forecast",
    desc: "A linear-regression forecast on the stock's own price history, fused with a weighted technical ensemble — with a confidence interval and 5-day outlook.",
    tag: "FORECAST",
  },
  {
    icon: "◉",
    title: "Real-Time Trend Analysis",
    desc: "Live prices, RSI, MACD, moving averages and momentum read the tape the moment you open a stock — India and US markets.",
    tag: "LIVE",
    live: true,
  },
  {
    icon: "❝",
    title: "AI Research Chat",
    desc: "Ask anything — “predict TCS”, “why is NVDA up?” — and get a grounded answer built from the actual model, not a generic chatbot.",
    tag: "CHAT",
  },
  {
    icon: "✓",
    title: "Transparent Backtests",
    desc: "Every forecast ships with its walk-forward hit rate, average error and profit factor — so you can see exactly how honest the model is.",
    tag: "PROOF",
  },
];

const PIPELINE = [
  { step: "01", title: "Fetch history", desc: "Live daily candles for any symbol — NSE, BSE or US." },
  { step: "02", title: "Engineer features", desc: "Moving averages, RSI, MACD, momentum, volatility, volume." },
  { step: "03", title: "Train the model", desc: "Linear regression on log prices + weighted signal ensemble." },
  { step: "04", title: "Backtest honestly", desc: "Walk-forward: train 30 days, predict next, slide, repeat." },
  { step: "05", title: "Explain the call", desc: "Every prediction lists the reasons and confidence — no black box." },
];

const TESTIMONIALS = [
  {
    name: "Arjun Mehta",
    role: "Retail investor · Mumbai",
    stars: 5,
    text: "The backtest hit-rate on the stock page changed how I look at predictions. It tells you when the model is weak instead of overselling confidence.",
  },
  {
    name: "Priya Sharma",
    role: "MBA finance student · Delhi",
    stars: 5,
    text: "I finally understand what RSI and MACD actually mean — the driver explanations read like a patient teacher, not a terminal.",
  },
  {
    name: "Daniel Cruz",
    role: "Day trader · Bengaluru",
    stars: 4,
    text: "Comparing NVDA against AAPL on one chart with the forecast overlay is slick. Fast, clean, and the live feed is genuinely real.",
  },
];

const STATS = [
  { value: "4M+", label: "candles analysed" },
  { value: "6", label: "model signals per stock" },
  { value: "100%", label: "of calls explained" },
  { value: "0", label: "black boxes" },
];

export default function Home() {
  const [lab, setLab] = useState<Quote[]>([]);

  useEffect(() => {
    let alive = true;
    (async () => {
      const qs = await fetchQuotes(["RELIANCE.NS", "NVDA", "TCS.NS"]);
      if (alive) setLab(qs);
    })();
    return () => {
      alive = false;
    };
  }, []);

  return (
    <>
      {/* ============ HERO ============ */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 chart-grid-bg" />
        <div className="absolute -top-40 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-teal/10 blur-[130px]" />
        <div className="absolute top-40 -left-32 h-96 w-96 rounded-full bg-blue-500/10 blur-[110px]" />
        <div className="absolute inset-0 hero-vignette" />
        <div className="absolute inset-0 grain" />

        <div className="container-x relative pb-16 pt-32 md:pb-24 md:pt-40">
          <Reveal>
            <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-teal/30 bg-teal/10 px-4 py-1.5 text-[12px] font-semibold text-teal">
                ✦ Cutting-edge AI market research.
              </span>
              <h1 className="h-display mt-6 text-[44px] leading-[1.02] sm:text-[60px] md:text-[72px]">
                Markets,<br />
                decoded by <span className="text-teal">AI.</span>
              </h1>
              <p className="mt-5 max-w-xl text-[15.5px] leading-relaxed text-soft">
                <span className="font-display italic text-teal">Every signal explained. Every forecast backtested.</span>{" "}
                Type any stock — Reliance, TCS, NVDA — and get a transparent ML forecast with the reasons, the
                confidence, and the proof.
              </p>
              <div className="mt-8 w-full flex justify-center">
                <SearchBar big />
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.15}>
            <div className="mx-auto mt-14 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
              {STATS.map((s) => (
                <div key={s.label} className="panel px-4 py-3.5 text-center">
                  <div className="font-display text-xl font-semibold text-bright">{s.value}</div>
                  <div className="mt-0.5 text-[11.5px] text-mute">{s.label}</div>
                </div>
              ))}
            </div>
          </Reveal>

          <HeroCards />
        </div>
      </section>

      <Ticker />

      {/* ============ MARKET IN MOTION (Rive-style showcase) ============ */}
      <section id="market" className="relative py-20 md:py-28">
        <div className="container-x">
          <Reveal>
            <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
              <div>
                <div className="kicker">Live market, in motion</div>
                <h2 className="h-display mt-3 text-3xl md:text-[42px]">
                  The market at a glance.
                </h2>
                <p className="mt-3 max-w-xl text-[14.5px] leading-relaxed text-soft">
                  A living board of Indian and US stocks — real prices, real moves. Hover to pause, click any card to
                  open its full ML forecast.
                </p>
              </div>
              <Link href="/watchlist" className="btn btn-teal shrink-0">
                Open watchlist ↗
              </Link>
            </div>
          </Reveal>
        </div>
        <div className="mt-12">
          <MarqueeRows />
        </div>
      </section>

      {/* ============ FEATURES ============ */}
      <section className="border-y border-hair bg-navy-2/40 py-20 md:py-28">
        <div className="container-x">
          <Reveal>
            <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
              <div>
                <div className="kicker">Why MarketMind</div>
                <h2 className="h-display mt-3 text-3xl md:text-[42px]">
                  Our AI simplifies every step of stock research.
                </h2>
              </div>
              <Link href="/#how" className="btn btn-ghost-dark shrink-0">
                • Learn how the model works
              </Link>
            </div>
            <p className="mt-3 max-w-2xl text-[14.5px] leading-relaxed text-soft">
              Real-time analysis, honest ML forecasts and explanations a beginner can actually understand — research
              without the terminal.
            </p>
          </Reveal>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f, i) => (
              <Reveal key={f.title} delay={i * 0.07}>
                <div className="panel group relative h-full overflow-hidden p-6 transition-colors hover:border-teal/40">
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal/12 text-lg text-teal">
                      {f.icon}
                    </span>
                    <span className="flex items-center gap-1.5 rounded-full bg-white/5 px-2.5 py-1 text-[10px] font-bold tracking-wider text-soft">
                      {f.live && <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-teal" />}
                      {f.tag}
                    </span>
                  </div>
                  <h3 className="font-display mt-5 text-[17px] font-semibold text-bright">{f.title}</h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-mute">{f.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ HOW PREDICTION WORKS ============ */}
      <section id="how" className="py-20 md:py-28">
        <div className="container-x">
          <Reveal>
            <div className="mx-auto max-w-2xl text-center">
              <div className="kicker">Inside the engine</div>
              <h2 className="h-display mt-3 text-3xl md:text-[42px]">How a prediction is made.</h2>
              <p className="mt-3 text-[14.5px] leading-relaxed text-soft">
                No black box. Every forecast on this platform follows the same five-step, fully transparent pipeline.
              </p>
            </div>
          </Reveal>

          <div className="relative mt-14">
            <div className="absolute left-0 right-0 top-7 hidden h-px bg-gradient-to-r from-transparent via-teal/40 to-transparent lg:block" />
            <div className="grid gap-6 lg:grid-cols-5">
              {PIPELINE.map((p, i) => (
                <Reveal key={p.step} delay={i * 0.08}>
                  <div className="panel relative h-full p-5">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-teal/12 font-display text-lg font-bold text-teal">
                      {p.step}
                    </div>
                    <h3 className="font-display mt-4 text-[15px] font-semibold text-bright">{p.title}</h3>
                    <p className="mt-1.5 text-[12.5px] leading-relaxed text-mute">{p.desc}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          {/* example driver explainer */}
          <Reveal delay={0.2}>
            <div className="panel mx-auto mt-12 max-w-3xl p-6 md:p-7">
              <div className="flex items-center gap-2">
                <span className="kicker">Sample output</span>
                <span className="rounded-full bg-white/5 px-2.5 py-0.5 text-[10.5px] font-semibold text-soft">TCS.NS · tomorrow</span>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <div className="rounded-xl bg-teal/12 px-4 py-2.5">
                  <div className="text-[11px] text-mute">Forecast</div>
                  <div className="font-display text-xl font-semibold text-teal">+0.9%</div>
                </div>
                <div className="rounded-xl bg-white/5 px-4 py-2.5">
                  <div className="text-[11px] text-mute">Confidence</div>
                  <div className="font-display text-xl font-semibold text-bright">74%</div>
                </div>
                <div className="rounded-xl bg-white/5 px-4 py-2.5">
                  <div className="text-[11px] text-mute">Backtest hit rate</div>
                  <div className="font-display text-xl font-semibold text-bright">58%</div>
                </div>
              </div>
              <div className="mt-4 space-y-2">
                {[
                  ["Price above 20-day average", "up"],
                  ["MACD bullish crossover", "up"],
                  ["RSI(14) at 58 — bullish momentum", "up"],
                ].map(([label, dir]) => (
                  <div key={label} className="flex items-center gap-2.5 rounded-lg bg-navy-3/70 px-3.5 py-2.5 text-[13px]">
                    <span className={`h-1.5 w-1.5 rounded-full ${dir === "up" ? "bg-up" : "bg-down"}`} />
                    <span className="text-soft">{label}</span>
                    <span className={`ml-auto text-[11.5px] font-semibold ${dir === "up" ? "text-up" : "text-down"}`}>
                      {dir === "up" ? "supports ↑" : "presses ↓"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============ STOCK LAB ============ */}
      <section className="border-y border-hair bg-navy-2/40 py-20 md:py-28">
        <div className="container-x">
          <Reveal>
            <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
              <div>
                <div className="kicker">Stock lab</div>
                <h2 className="h-display mt-3 text-3xl md:text-[42px]">Start with a household name.</h2>
                <p className="mt-3 max-w-xl text-[14.5px] text-soft">
                  Each card opens the full research desk — live chart, forecast, indicators and the AI summary.
                </p>
              </div>
              <Link href="/compare" className="btn btn-ghost-dark shrink-0">
                Compare any two stocks ↗
              </Link>
            </div>
          </Reveal>
          <div className="mt-10 grid gap-5 sm:grid-cols-3">
            {lab.map((q, i) => (
              <Reveal key={q.symbol} delay={i * 0.08}>
                <StockCard {...q} />
              </Reveal>
            ))}
            {lab.length === 0 &&
              ["RELIANCE.NS", "NVDA", "TCS.NS"].map((s) => <div key={s} className="skeleton h-[150px] rounded-2xl" />)}
          </div>
        </div>
      </section>

      {/* ============ TESTIMONIALS ============ */}
      <section className="py-20 md:py-28">
        <div className="container-x">
          <Reveal>
            <div className="mx-auto max-w-2xl text-center">
              <div className="kicker">Loved by explorers of the market</div>
              <h2 className="h-display mt-3 text-3xl md:text-[42px]">Trusted by curious investors.</h2>
              <p className="mt-3 text-[14.5px] text-soft">
                From first-time investors to full-time traders — read how transparent AI changed their research.
              </p>
            </div>
          </Reveal>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {TESTIMONIALS.map((t, i) => (
              <Reveal key={t.name} delay={i * 0.08}>
                <div className="panel h-full p-6">
                  <div className="flex gap-1 text-gold">{"★".repeat(t.stars)}</div>
                  <p className="mt-3.5 text-[13.5px] leading-relaxed text-soft">{t.text}</p>
                  <div className="mt-5 flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-teal/15 font-display text-sm font-bold text-teal">
                      {t.name[0]}
                    </span>
                    <div>
                      <div className="text-[13.5px] font-semibold text-bright">{t.name}</div>
                      <div className="text-[11.5px] text-mute">{t.role}</div>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="mt-6 text-center text-[11.5px] text-mute">
            Sample feedback for demo purposes — never presented as real user quotes.
          </p>
        </div>
      </section>

      {/* ============ FAQ ============ */}
      <section className="border-y border-hair bg-navy-2/40 py-20 md:py-28">
        <div className="container-x">
          <Reveal>
            <div className="mx-auto max-w-2xl text-center">
              <div className="kicker">Quick answers</div>
              <h2 className="h-display mt-3 text-3xl md:text-[42px]">Common questions from smart investors.</h2>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="mt-10">
              <FAQ />
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============ CTA ============ */}
      <section className="relative overflow-hidden py-24 md:py-32">
        <div className="absolute inset-0 chart-grid-bg opacity-60" />
        <div className="absolute bottom-0 left-1/2 h-96 w-[700px] -translate-x-1/2 rounded-full bg-teal/12 blur-[120px]" />
        <div className="container-x relative text-center">
          <Reveal>
            <h2 className="h-display mx-auto max-w-3xl text-4xl md:text-[56px]">
              Understand any stock<br />
              <span className="text-teal">in seconds.</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-[15px] text-soft">
              Live data, transparent ML forecasts, and explanations you can actually trust. Start with one symbol.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link href="/stock/RELIANCE.NS" className="btn btn-teal">
                Open the lab ↗
              </Link>
              <Link href="/compare" className="btn btn-ghost-dark">
                Compare stocks
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
