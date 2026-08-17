# MarketMind — Markets, decoded by AI

An AI-powered stock research desk: live market data, transparent machine-learning
forecasts, honest walk-forward backtests, and plain-language explanations. Built for
Indian markets first (NSE/BSE) alongside major US stocks.

## What it does

- **Live market board** — real prices and sparklines for NSE/BSE and US stocks in a
  motion-rich showcase (marquee rows, camera drift, 3D tilt).
- **Stock lab** — for any symbol: live chart (1M/3M/6M/1Y), ML forecast with
  confidence and a 5-day outlook, full technical indicators with plain-language
  meanings, an AI research summary, and watchlist saving.
- **Compare** — normalised 1-year overlay of up to 4 stocks with per-stock
  forecast and backtest hit rate.
- **AI research chat** — asks grounded in the live model ("predict TCS",
  "compare NVDA vs Apple", "what is RSI?"), with optional Gemini enrichment
  when a `GEMINI_API_KEY` is configured.

## How the ML works (no black box)

Every forecast is produced by the same transparent pipeline in `lib/ml.ts`:

1. **Features** — SMA20/50, EMA12/26, RSI(14), MACD, 5/20-day momentum,
   annualised volatility, ATR(14), 52-week range, volume confirmation.
2. **Regression** — linear regression on log prices over a 30-day window, with
   the daily drift damped to the stock's own typical daily move (ATR) so
   forecasts stay realistic.
3. **Direction ensemble** — a weighted vote of explainable technical signals
   produces the up/down/flat call.
4. **Walk-forward backtest** — train 30 days, predict the next, slide forward,
   repeat over all history. The hit rate, average error and profit factor are
   shown next to every forecast, and they drive an honest confidence score.

Forecasts are statistical research aids built on price history only — never
investment advice.

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # production build
```

## Data

Live candles and search come from Yahoo Finance's public endpoints, proxied
through the app's API routes (`/api/chart`, `/api/search`, `/api/quotes`) so no
browser CORS or API keys are needed. If the feed is unreachable, routes fall
back to deterministic synthetic data so the demo never breaks.

Watchlist and saved state live in the browser (localStorage).

## Stack

Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · Framer Motion · custom
SVG charts. No database, no API keys required.
