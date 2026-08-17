export function fmtMoney(n: number, currency = "INR"): string {
  const v = Math.round(n);
  if (currency === "INR") {
    if (Math.abs(v) >= 10000000) return "₹" + (v / 10000000).toFixed(2) + "Cr";
    if (Math.abs(v) >= 100000) return "₹" + (v / 100000).toFixed(2) + "L";
    return "₹" + v.toLocaleString("en-IN");
  }
  return "$" + v.toLocaleString("en-US");
}

export function fmtNum(n: number, digits = 2): string {
  return n.toLocaleString("en-IN", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

export function fmtPct(n: number, digits = 2): string {
  return (n >= 0 ? "+" : "") + n.toFixed(digits) + "%";
}

export function fmtDate(ms: number): string {
  return new Date(ms).toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
}

export function fmtDateTime(ms: number): string {
  return new Date(ms).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function signed(n: number, digits = 2): string {
  return (n >= 0 ? "+" : "") + n.toFixed(digits);
}
