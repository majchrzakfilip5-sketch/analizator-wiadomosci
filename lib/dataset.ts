import { demoInsights, demoSource } from "@/lib/sources/demo-source";
import type { AnalyzedMessage, ProductInsight, ProductRef } from "@/lib/sources/types";

export interface Dataset {
  messages: AnalyzedMessage[];
  products: ProductRef[];
  insights: Record<string, ProductInsight>;
}

/** Dane demo z gotowymi kategoriami, składane bez żadnego zapytania sieciowego. */
export function buildDemoDataset(): Dataset {
  const classifications = demoSource.readClassifications();
  const messages: AnalyzedMessage[] = demoSource.readMessages().map((message) => ({
    ...message,
    category: classifications[message.id] ?? "inne",
    origin: "demo",
  }));

  return {
    messages,
    products: demoSource.readProducts(),
    insights: demoInsights,
  };
}
