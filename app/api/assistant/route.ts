import { NextRequest, NextResponse } from "next/server";
import { fetchYahooChart } from "@/lib/yahoo";
import { predict, computeIndicators } from "@/lib/ml";
import { answerQuery, extractSymbols } from "@/lib/assistant";
import { metaFor } from "@/lib/data";
import type { Candle, Prediction, IndicatorSet } from "@/lib/types";

export async function POST(req: NextRequest) {
  let q = "";
  try {
    const body = await req.json();
    q = String(body?.q || "").trim();
  } catch {
    /* ignore */
  }
  if (!q) return NextResponse.json({ text: "Ask me anything about a stock — try “predict TCS”." });

  // pre-fetch candles for any symbols mentioned so the sync brain can use the real model
  const mentioned = extractSymbols(q);
  const candles = new Map<string, Candle[]>();
  const preds = new Map<string, Prediction | null>();
  const inds = new Map<string, IndicatorSet | null>();

  await Promise.all(
    mentioned.map(async (sym) => {
      try {
        const c = await fetchYahooChart(sym, "1y", "1d");
        candles.set(sym, c);
        preds.set(sym, predict(c));
        inds.set(sym, computeIndicators(c));
      } catch {
        preds.set(sym, null);
        inds.set(sym, null);
      }
    })
  );

  const ctx = {
    predict: (s: string) => (preds.has(s) ? preds.get(s)! : null),
    indicatorsOf: (s: string) => (inds.has(s) ? inds.get(s)! : null),
    currencyOf: (s: string) => metaFor(s).currency,
    nameOf: (s: string) => metaFor(s).name,
  };

  let answer = answerQuery(q, ctx);

  // optional Gemini enrichment — only if a key is configured
  const key = process.env.GEMINI_API_KEY;
  if (key) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text: `You are the research assistant inside an AI stock research platform. Re-write the following factual answer to be natural, friendly and concise (max 120 words). Keep every number and claim intact — never invent data. If the answer is a definition or general explanation, polish it lightly. Answer:\n\n${answer}`,
                  },
                ],
              },
            ],
          }),
        }
      );
      if (res.ok) {
        const json = await res.json();
        const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (typeof text === "string" && text.trim()) answer = text.trim();
      }
    } catch {
      /* fall back to the built-in answer */
    }
  }

  return NextResponse.json({ text: answer });
}
