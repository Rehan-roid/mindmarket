import type { Metadata } from "next";
import StockClient from "./StockClient";

export async function generateMetadata({ params }: { params: Promise<{ symbol: string }> }): Promise<Metadata> {
  const { symbol } = await params;
  return { title: `Stock Lab — ${decodeURIComponent(symbol)}`, description: "AI stock research desk" };
}

export default async function StockPage({ params }: { params: Promise<{ symbol: string }> }) {
  const { symbol } = await params;
  return <StockClient symbol={decodeURIComponent(symbol)} />;
}
