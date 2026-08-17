export interface Candle {
  t: number; // epoch ms
  o: number;
  h: number;
  l: number;
  c: number;
  v: number;
}

export interface Quote {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePct: number;
  currency: string;
  spark: number[];
}

export interface SearchResult {
  symbol: string;
  name: string;
  exchange: string;
  type: string;
  currency?: string;
}

export interface IndicatorSet {
  sma20: number | null;
  sma50: number | null;
  ema12: number | null;
  ema26: number | null;
  rsi14: number | null;
  macd: number | null;
  macdSignal: number | null;
  momentum5: number | null;
  momentum20: number | null;
  vol20: number | null; // 20d annualized volatility
  atr14: number | null;
  high52: number | null;
  low52: number | null;
}

export interface Driver {
  name: string;
  value: number;
  weight: number; // 0..1 importance
  direction: "up" | "down" | "neutral";
  reason: string;
}

export interface Backtest {
  hitRate: number; // 0..1
  samples: number;
  avgErrorPct: number; // mean abs prediction error %
  profitFactor: number; // strategy PnL vs buy-and-hold over window
  directionAgreement: number; // 0..1 agreement between ML and simple trend
}

export interface ForecastPoint {
  date: string;
  value: number;
}

export interface Prediction {
  symbol: string;
  asOf: string;
  price: number;
  nextClose: number;
  nextChangePct: number;
  nextLow: number;
  nextHigh: number;
  direction: "up" | "down" | "flat";
  confidence: number; // 0..1
  trend3d: number;
  trend1w: number;
  trend1m: number;
  forecast5: ForecastPoint[];
  backtest: Backtest;
  drivers: Driver[];
  horizonDays: number;
  disclaimer: string;
}
