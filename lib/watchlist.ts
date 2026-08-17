const KEY = "marketmind:watchlist";

export function loadWatchlist(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function saveWatchlist(list: string[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* ignore */
  }
}

export function toggleWatchlist(symbol: string): string[] {
  const cur = loadWatchlist();
  const next = cur.includes(symbol) ? cur.filter((s) => s !== symbol) : [...cur, symbol];
  saveWatchlist(next);
  return next;
}
