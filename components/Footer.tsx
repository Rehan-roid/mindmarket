import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-hair bg-navy-2/40">
      <div className="container-x py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal text-teal-ink">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                  <path d="M4 18v-4M10 18V8M16 18v-7M22 18V5" />
                </svg>
              </span>
              <span className="font-display text-lg font-bold tracking-tight text-bright">
                Market<span className="text-teal">Mind</span>
              </span>
            </div>
            <p className="mt-4 max-w-xs text-[13.5px] leading-relaxed text-mute">
              Markets, decoded by AI. Transparent machine-learning forecasts with honest backtests — research aid,
              never investment advice.
            </p>
            <Link href="/compare" className="btn btn-teal btn-sm mt-5">
              Try it now ↗
            </Link>
          </div>

          <div>
            <div className="kicker mb-3">Product</div>
            <ul className="space-y-2.5 text-[13.5px] text-soft">
              <li><Link href="/#market" className="hover:text-bright">Live Market</Link></li>
              <li><Link href="/#how" className="hover:text-bright">How prediction works</Link></li>
              <li><Link href="/compare" className="hover:text-bright">Stock Compare</Link></li>
              <li><Link href="/watchlist" className="hover:text-bright">Watchlist</Link></li>
            </ul>
          </div>

          <div>
            <div className="kicker mb-3">Research</div>
            <ul className="space-y-2.5 text-[13.5px] text-soft">
              <li><Link href="/stock/RELIANCE.NS" className="hover:text-bright">Reliance forecast</Link></li>
              <li><Link href="/stock/TCS.NS" className="hover:text-bright">TCS forecast</Link></li>
              <li><Link href="/stock/NVDA" className="hover:text-bright">NVIDIA forecast</Link></li>
              <li><Link href="/stock/AAPL" className="hover:text-bright">Apple forecast</Link></li>
            </ul>
          </div>

          <div>
            <div className="kicker mb-3">Company</div>
            <ul className="space-y-2.5 text-[13.5px] text-soft">
              <li><span className="cursor-default">About</span></li>
              <li><span className="cursor-default">Methodology</span></li>
              <li><span className="cursor-default">Contact</span></li>
              <li><span className="cursor-default">Privacy</span></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-hair pt-6 text-[12.5px] text-mute sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 MarketMind. Markets, decoded by AI.</p>
          <p>
            Demo mode: live prices via public market data; forecasts are statistical models on price history, not
            investment advice.
          </p>
        </div>
      </div>
    </footer>
  );
}
