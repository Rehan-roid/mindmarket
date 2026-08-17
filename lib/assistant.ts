import type { Prediction, IndicatorSet } from "./types";
import { fmtMoney, fmtPct, fmtNum } from "./format";

export interface Summary {
  headline: string;
  bullets: string[];
  tone: "up" | "down" | "neutral";
}

/** Plain-language summary of a prediction + indicators, derived from the model output itself. */
export function summarizePrediction(
  pred: Prediction,
  ind: IndicatorSet,
  currency: string,
  name?: string
): Summary {
  const label = name || pred.symbol;
  const dir = pred.nextChangePct >= 0.15 ? "upward" : pred.nextChangePct <= -0.15 ? "downward" : "sideways";
  const headline = `${label} is forecast ${dir} for the next session — ${fmtPct(pred.nextChangePct)} to ${fmtMoney(pred.nextClose, currency)}, with ${Math.round(pred.confidence * 100)}% model confidence.`;

  const bullets: string[] = [];
  if (pred.backtest.hitRate > 0.55) {
    bullets.push(`The model has been directionally right ${Math.round(pred.backtest.hitRate * 100)}% of the time on this stock's own walk-forward backtest — above the 50% coin-flip baseline.`);
  } else if (pred.backtest.hitRate > 0) {
    bullets.push(`Honest note: the walk-forward backtest hit rate is ${Math.round(pred.backtest.hitRate * 100)}% — close to chance, so treat this forecast as low conviction.`);
  }
  if (ind.rsi14 != null) {
    if (ind.rsi14 > 70) bullets.push(`RSI(14) at ${fmtNum(ind.rsi14, 1)} signals overbought conditions — pullback pressure is real.`);
    else if (ind.rsi14 < 30) bullets.push(`RSI(14) at ${fmtNum(ind.rsi14, 1)} is oversold — a bounce attempt is possible.`);
    else bullets.push(`RSI(14) at ${fmtNum(ind.rsi14, 1)} sits in the neutral zone — momentum is balanced.`);
  }
  if (ind.macd != null && ind.macdSignal != null) {
    bullets.push(`MACD is ${ind.macd > ind.macdSignal ? "above its signal line (bullish momentum)" : "below its signal line (bearish momentum)"}.`);
  }
  if (pred.trend1m !== 0) {
    bullets.push(`The stock is ${pred.trend1m > 0 ? "up" : "down"} ${fmtPct(Math.abs(pred.trend1m * 100), 1)} over the past month.`);
  }
  if (pred.drivers.length > 0) {
    bullets.push(`Top driver: ${pred.drivers[0].name} — ${pred.drivers[0].reason.toLowerCase()}.`);
  }
  const ensembleUp = pred.direction === "up";
  const regUp = pred.nextChangePct >= 0;
  if (ensembleUp !== regUp) {
    bullets.push(`Note: the technical ensemble leans ${ensembleUp ? "bullish" : "bearish"} while the regression is ${regUp ? "positive" : "negative"} — signals conflict, so treat this as a mixed call.`);
  }
  bullets.push("This is a statistical forecast on price history only — research aid, not investment advice.");

  const tone: Summary["tone"] = pred.direction === "up" ? "up" : pred.direction === "down" ? "down" : "neutral";
  return { headline, bullets, tone };
}

/** Answer a free-form question using the live model when a symbol is mentioned. */
export function answerQuery(
  q: string,
  ctx: {
    predict: (s: string) => Prediction | null;
    indicatorsOf: (s: string) => IndicatorSet | null;
    currencyOf: (s: string) => string;
    nameOf: (s: string) => string;
  }
): string {
  const query = q.toLowerCase().trim();

  if (/predict|forecast|outlook|analyse|analyze|analysis|think about|should i buy|how is/.test(query)) {
    const sym = extractSymbol(query);
    if (sym) {
      const pred = ctx.predict(sym);
      if (!pred) return `I couldn't build a forecast for ${sym} — not enough price history yet. Try a major symbol like RELIANCE.NS, TCS.NS, NVDA or AAPL.`;
      const sum = summarizePrediction(pred, ctx.indicatorsOf(sym) ?? emptyIndicators(), ctx.currencyOf(sym), ctx.nameOf(sym));
      return `${sum.headline}\n\n• ${sum.bullets.join("\n• ")}`;
    }
    return "Which stock should I analyse? Try “predict TCS” or “analyse NVDA”. I work with NSE/BSE symbols (RELIANCE.NS, TCS.NS…) and US stocks (AAPL, NVDA, TSLA…).";
  }

  if (/compare|vs|versus|difference between/.test(query)) {
    const symbols = extractTwoSymbols(query);
    if (symbols.length === 2) {
      const [a, b] = symbols;
      const pa = ctx.predict(a);
      const pb = ctx.predict(b);
      if (!pa || !pb) return `I couldn't fetch both ${a} and ${b}. Check the symbols and try again.`;
      const da = pa.nextChangePct >= 0.1 ? "bullish" : pa.nextChangePct <= -0.1 ? "bearish" : "sideways";
      const db = pb.nextChangePct >= 0.1 ? "bullish" : pb.nextChangePct <= -0.1 ? "bearish" : "sideways";
      return `Comparison: ${a} looks ${da} (+${pa.nextChangePct.toFixed(2)}% forecast, ${Math.round(pa.backtest.hitRate * 100)}% model hit rate) vs ${b} which looks ${db} (${pb.nextChangePct.toFixed(2)}%, ${Math.round(pb.backtest.hitRate * 100)}% hit rate). Head to the Compare page for the full overlay chart. Remember: past patterns aren't guarantees — this is a research aid, not advice.`;
    }
    return "Tell me two symbols to compare — e.g. “compare RELIANCE.NS and TCS.NS” or “NVDA vs AAPL”.";
  }

  if (/rsi/.test(query))
    return "RSI (Relative Strength Index) measures momentum from 0–100. Above 70 is usually considered overbought, below 30 oversold. MarketMind shows RSI(14) with a plain-language read on every stock page.";
  if (/macd/.test(query))
    return "MACD (Moving Average Convergence Divergence) compares a fast and slow moving average. When the MACD line is above its signal line, momentum is considered bullish; below, bearish. MarketMind shows it on every stock page with the crossover read.";
  if (/moving average|sma|ema/.test(query))
    return "Moving averages smooth out price noise. SMA20 shows the short-term trend, SMA50 the medium-term. Price above the average usually signals an uptrend — below, a downtrend.";
  if (/pe ratio|p\/e|valuation/.test(query))
    return "P/E (price-to-earnings) measures how much you pay per ₹1 of earnings — a rough valuation gauge. MarketMind focuses on price-based ML signals; for fundamentals, pair it with your own research or a fundamentals screener.";
  if (/volatility|beta|risk/.test(query))
    return "MarketMind shows annualised volatility — how much a stock's daily returns typically swing in a year. Higher volatility = higher risk AND higher potential reward. The ATR (average true range) shows the typical daily move in price terms.";
  if (/top stocks|best stocks|good stocks|nifty|large.?cap|blue.?chip/.test(query))
    return "Start with the market board on the home page — Reliance, TCS, HDFC Bank, Infosys, ICICI Bank, Airtel and Tata Motors are heavily-traded NSE names with enough history for solid backtests. NVDA, AAPL, MSFT are the US equivalents. Open any of them to see the forecast and its honest hit rate.";
  if (/what is marketmind|about|who made|what do you do/.test(query))
    return "MarketMind is an AI stock research desk: live market data, transparent ML forecasts (indicators + linear regression + an explainable ensemble), walk-forward backtests and plain-language explanations. It never hides a prediction inside a black box — and it never claims to be investment advice.";
  if (/help|what can you/.test(query))
    return "Try: “predict TCS”, “analyse NVDA”, “compare RELIANCE.NS and TCS.NS”, “what is RSI?”, “top Nifty stocks”. I answer from the live model running in your browser.";

  return "I can analyse any stock with our transparent ML engine — try “predict TCS”, “analyse NVDA”, or “compare RELIANCE.NS and INFY.NS”. I can also explain indicators: ask “what is RSI?” or “what is MACD?”.";
}

function emptyIndicators(): IndicatorSet {
  return {
    sma20: null, sma50: null, ema12: null, ema26: null, rsi14: null, macd: null, macdSignal: null,
    momentum5: null, momentum20: null, vol20: null, atr14: null, high52: null, low52: null,
  };
}

const SKIP = new Set(["RSI", "MACD", "SMA", "EMA", "PE", "P/E", "NSE", "BSE", "USD", "INR", "NIFTY", "SENSEX", "AI", "ML", "EPS", "ROE", "IPO", "GDP"]);
const STOP_WORDS = new Set([
  "predict", "prediction", "forecast", "forecasts", "outlook", "analyse", "analyze", "analysis",
  "think", "about", "should", "buy", "sell", "how", "what", "when", "where", "why", "is", "are",
  "was", "the", "of", "for", "and", "vs", "versus", "compared", "comparing", "compare", "with",
  "on", "in", "to", "a", "an", "me", "you", "price", "stock", "stocks", "today", "tomorrow",
  "next", "session", "day", "week", "month", "does", "do", "can", "tell", "show", "look", "at",
]);

const NAME_MAP: Record<string, string> = {
  reliance: "RELIANCE.NS", tcs: "TCS.NS", "tata consultancy": "TCS.NS", infosys: "INFY.NS",
  hdfc: "HDFCBANK.NS", "hdfc bank": "HDFCBANK.NS", icici: "ICICIBANK.NS", "icici bank": "ICICIBANK.NS",
  airtel: "BHARTIARTL.NS", bharti: "BHARTIARTL.NS", "tata motors": "TATAMOTORS.NS", sbi: "SBIN.NS",
  "state bank": "SBIN.NS", zomato: "ZOMATO.NS", wipro: "WIPRO.NS", "tata steel": "TATASTEEL.NS",
  "larsen": "LT.NS", "l&t": "LT.NS", "hindustan unilever": "HINDUNILVR.NS", hul: "HINDUNILVR.NS",
  adani: "ADANIENT.NS", paytm: "PAYTM.NS", apple: "AAPL", microsoft: "MSFT", google: "GOOGL",
  alphabet: "GOOGL", amazon: "AMZN", nvidia: "NVDA", tesla: "TSLA", meta: "META", facebook: "META",
  nifty: "^NSEI", sensex: "^BSESN", itc: "ITC.NS", tata: "TATAMOTORS.NS", "tata power": "TATAPOWER.NS",
};

const TICKER_RE = /^[A-Z]{1,5}(?:\.[A-Z]{1,2})?$/;

/** Extract real symbols from free text — resolves company names too. */
export function extractSymbols(q: string): string[] {
  const lower = q.toLowerCase();
  const fromNames: string[] = [];
  for (const key of Object.keys(NAME_MAP)) {
    if (lower.includes(key)) fromNames.push(NAME_MAP[key]);
  }
  const tokens = q.toUpperCase().replace(/[^A-Z0-9.\s]/g, " ").split(/\s+/);
  const fromTickers = tokens.filter(
    (t) => t && TICKER_RE.test(t) && !STOP_WORDS.has(t.toLowerCase()) && !SKIP.has(t)
  );
  const merged = [...fromNames, ...fromTickers];
  // prefer exchange-qualified tickers, then plain tickers, then names
  const ranked = merged.sort((a, b) => {
    const score = (s: string) => (s.includes(".") ? 2 : s.length === 1 ? 0 : 1);
    return score(b) - score(a);
  });
  return [...new Set(ranked)].slice(0, 2);
}

function extractSymbol(q: string): string | null {
  return extractSymbols(q)[0] ?? null;
}

function extractTwoSymbols(q: string): string[] {
  return extractSymbols(q).slice(0, 2);
}
