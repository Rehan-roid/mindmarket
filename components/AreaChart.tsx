"use client";

import { useMemo, useRef, useState } from "react";
import type { Candle } from "@/lib/types";
import { fmtNum } from "@/lib/format";

interface Props {
  candles: Candle[];
  forecast?: { date: string; value: number }[];
  height?: number;
}

export default function AreaChart({ candles, forecast, height = 320 }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);

  const W = 900;
  const H = height;
  const padL = 14;
  const padR = 14;
  const padT = 18;
  const padB = 26;

  const { x, y, line, area, gridY, yTicks, lastX, lastY, forePath, foreEnd } = useMemo(() => {
    const closes = candles.map((c) => c.c);
    const fvals = forecast ? forecast.map((f) => f.value) : [];
    const all = [...closes, ...fvals];
    const min = Math.min(...all);
    const max = Math.max(...all);
    const span = max - min || 1;
    const innerW = W - padL - padR;
    const innerH = H - padT - padB;

    const xf = (i: number) => padL + (i / Math.max(1, candles.length - 1)) * innerW;
    const yf = (v: number) => padT + innerH - ((v - min) / span) * innerH;

    const pts = candles.map((c, i) => [xf(i), yf(c.c)] as const);
    const line = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
    const area = `${line} L${xf(candles.length - 1).toFixed(1)},${(padT + innerH).toFixed(1)} L${xf(0).toFixed(1)},${(padT + innerH).toFixed(1)} Z`;

    const gridY: number[] = [];
    const yTicks: number[] = [];
    for (let g = 0; g <= 4; g++) {
      const v = min + (span * g) / 4;
      gridY.push(yf(v));
      yTicks.push(v);
    }

    const lastXv = xf(candles.length - 1);
    const lastYv = yf(closes[closes.length - 1]);

    let forePath = "";
    let foreEnd: [number, number] | null = null;
    if (forecast && forecast.length > 0) {
      const startX = lastXv;
      const startY = lastYv;
      const fw = innerW * 0.16;
      const seg = fw / forecast.length;
      let d = `M${startX.toFixed(1)},${startY.toFixed(1)}`;
      forecast.forEach((f, i) => {
        d += ` L${(startX + seg * (i + 1)).toFixed(1)},${yf(f.value).toFixed(1)}`;
      });
      forePath = d;
      foreEnd = [startX + seg * forecast.length, yf(forecast[forecast.length - 1].value)];
    }

    return { x: xf, y: yf, line, area, gridY, yTicks, lastX: lastXv, lastY: lastYv, forePath, foreEnd };
  }, [candles, forecast, H]);

  const onMove = (e: React.MouseEvent) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const idx = Math.round(((px - padL) / (W - padL - padR)) * (candles.length - 1));
    setHover(Math.max(0, Math.min(candles.length - 1, idx)));
  };

  const hc = hover != null ? candles[hover] : null;

  return (
    <div ref={ref} className="relative w-full select-none" onMouseMove={onMove} onMouseLeave={() => setHover(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: "auto" }}>
        <defs>
          <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2DD4BF" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#2DD4BF" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {gridY.map((gy, i) => (
          <g key={i}>
            <line x1={padL} x2={W - padR} y1={gy} y2={gy} stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
            <text x={W - padR - 4} y={gy - 5} textAnchor="end" fontSize="10" fill="#7186A6">
              {fmtNum(yTicks[i])}
            </text>
          </g>
        ))}
        <path d={area} fill="url(#areaFill)" />
        <path d={line} fill="none" stroke="#2DD4BF" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" className="draw-line" />
        {forePath && (
          <>
            <line x1={lastX} x2={foreEnd![0]} y1={lastY} y2={lastY} stroke="rgba(251,191,36,0.5)" strokeWidth="1" strokeDasharray="3 4" />
            <path d={forePath} fill="none" stroke="#FBBF24" strokeWidth="2.2" strokeDasharray="6 5" strokeLinecap="round" />
            {foreEnd && <circle cx={foreEnd[0]} cy={foreEnd[1]} r="4" fill="#FBBF24" />}
          </>
        )}
        <circle cx={lastX} cy={lastY} r="4.5" fill="#2DD4BF" stroke="#06202B" strokeWidth="2" />

        {hc && hover != null && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={padT} y2={H - padB} stroke="rgba(255,255,255,0.25)" strokeWidth="1" strokeDasharray="3 3" />
            <circle cx={x(hover)} cy={y(hc.c)} r="4" fill="#fff" stroke="#2DD4BF" strokeWidth="2" />
          </g>
        )}
      </svg>

      {hc && hover != null && (
        <div
          className="glass pointer-events-none absolute top-2 z-10 rounded-xl px-3 py-2 text-[12px]"
          style={{
            left: `${(x(hover) / W) * 100}%`,
            transform: x(hover) > W * 0.7 ? "translateX(calc(-100% - 8px))" : "translateX(8px)",
          }}
        >
          <div className="font-semibold text-bright">
            {new Date(hc.t).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
          </div>
          <div className="mt-0.5 text-teal font-semibold">O {fmtNum(hc.o)} · C {fmtNum(hc.c)}</div>
          <div className="text-mute">H {fmtNum(hc.h)} · L {fmtNum(hc.l)}</div>
        </div>
      )}
    </div>
  );
}
