import type { Candle } from "./types";

export interface StockMeta {
  symbol: string;
  name: string;
  exchange: string;
  currency: "INR" | "USD";
  base: number; // synthetic base price for fallback
}

export const FEATURED: StockMeta[] = [
  { symbol: "RELIANCE.NS", name: "Reliance Industries", exchange: "NSE", currency: "INR", base: 2950 },
  { symbol: "TCS.NS", name: "Tata Consultancy Services", exchange: "NSE", currency: "INR", base: 3900 },
  { symbol: "HDFCBANK.NS", name: "HDFC Bank", exchange: "NSE", currency: "INR", base: 1680 },
  { symbol: "INFY.NS", name: "Infosys", exchange: "NSE", currency: "INR", base: 1500 },
  { symbol: "ICICIBANK.NS", name: "ICICI Bank", exchange: "NSE", currency: "INR", base: 1080 },
  { symbol: "BHARTIARTL.NS", name: "Bharti Airtel", exchange: "NSE", currency: "INR", base: 1290 },
  { symbol: "TATAMOTORS.NS", name: "Tata Motors", exchange: "NSE", currency: "INR", base: 680 },
  { symbol: "SBIN.NS", name: "State Bank of India", exchange: "NSE", currency: "INR", base: 700 },
  { symbol: "ITC.NS", name: "ITC", exchange: "NSE", currency: "INR", base: 420 },
  { symbol: "ZOMATO.NS", name: "Zomato", exchange: "NSE", currency: "INR", base: 190 },
  { symbol: "WIPRO.NS", name: "Wipro", exchange: "NSE", currency: "INR", base: 480 },
  { symbol: "TATASTEEL.NS", name: "Tata Steel", exchange: "NSE", currency: "INR", base: 140 },
  { symbol: "LT.NS", name: "Larsen & Toubro", exchange: "NSE", currency: "INR", base: 3500 },
  { symbol: "HINDUNILVR.NS", name: "Hindustan Unilever", exchange: "NSE", currency: "INR", base: 2400 },
  { symbol: "ADANIENT.NS", name: "Adani Enterprises", exchange: "NSE", currency: "INR", base: 2900 },
  { symbol: "PAYTM.NS", name: "One 97 Communications", exchange: "NSE", currency: "INR", base: 820 },
  { symbol: "AAPL", name: "Apple", exchange: "NASDAQ", currency: "USD", base: 215 },
  { symbol: "MSFT", name: "Microsoft", exchange: "NASDAQ", currency: "USD", base: 430 },
  { symbol: "GOOGL", name: "Alphabet", exchange: "NASDAQ", currency: "USD", base: 175 },
  { symbol: "AMZN", name: "Amazon", exchange: "NASDAQ", currency: "USD", base: 190 },
  { symbol: "NVDA", name: "NVIDIA", exchange: "NASDAQ", currency: "USD", base: 135 },
  { symbol: "TSLA", name: "Tesla", exchange: "NASDAQ", currency: "USD", base: 260 },
  { symbol: "META", name: "Meta Platforms", exchange: "NASDAQ", currency: "USD", base: 560 },
];

export const INDICES = [
  { symbol: "^NSEI", name: "Nifty 50", currency: "INR", base: 24500 },
  { symbol: "^BSESN", name: "Sensex", currency: "INR", base: 80500 },
  { symbol: "^GSPC", name: "S&P 500", currency: "USD", base: 5600 },
  { symbol: "^IXIC", name: "Nasdaq", currency: "USD", base: 18000 },
  { symbol: "^DJI", name: "Dow Jones", currency: "USD", base: 41000 },
];

export function metaFor(symbol: string): StockMeta {
  const found = FEATURED.find((s) => s.symbol === symbol);
  if (found) return found;
  const currency = symbol.endsWith(".NS") || symbol.endsWith(".BO") ? ("INR" as const) : ("USD" as const);
  return { symbol, name: symbol.replace(".NS", "").replace(".BO", ""), exchange: "—", currency, base: 100 };
}

/* deterministic PRNG so fallback data is stable across reloads */
function hashSeed(str: string): number {
  let h = 1779033703;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return h >>> 0;
}

function mulberry32(a: number) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Deterministic synthetic daily candles (weekdays, last `days` days). */
export function syntheticSeries(symbol: string, days = 260): Candle[] {
  const meta = metaFor(symbol);
  const rand = mulberry32(hashSeed(symbol + ":" + days));
  const out: Candle[] = [];
  const now = new Date();
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 15, 30, 0, 0);
  // walk backwards
  let price = meta.base * (0.85 + rand() * 0.3);
  const drift = (rand() - 0.47) * 0.0012; // slight positive bias most days
  const vol = 0.012 + rand() * 0.014;
  const dates: Date[] = [];
  const d = new Date(end);
  while (dates.length < days) {
    if (d.getDay() !== 0 && d.getDay() !== 6) dates.push(new Date(d));
    d.setDate(d.getDate() - 1);
  }
  dates.reverse();
  for (const date of dates) {
    const shock = (rand() - 0.5) * 2 * vol;
    const o = price;
    const c = Math.max(1, o * (1 + drift + shock));
    const hi = Math.max(o, c) * (1 + rand() * vol * 0.7);
    const lo = Math.min(o, c) * (1 - rand() * vol * 0.7);
    const v = Math.round(1e6 + rand() * 9e6);
    out.push({ t: date.getTime(), o, h: hi, l: lo, c, v });
    price = c;
  }
  return out;
}
