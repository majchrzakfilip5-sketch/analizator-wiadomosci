import { describe, expect, it } from "vitest";
import {
  SHIFT_LEAD,
  applyFilters,
  buildProductRows,
  buildTimeSeries,
  neededToShift,
  summarize,
} from "@/lib/analytics";
import { buildDemoDataset } from "@/lib/dataset";
import type { AnalyzedMessage, CategoryId } from "@/lib/sources/types";

const data = buildDemoDataset();
const now = Math.max(...data.messages.map((message) => Date.parse(message.date)));

function addMessages(productId: string, category: CategoryId, count: number): AnalyzedMessage[] {
  const product = data.products.find((item) => item.id === productId)!;
  return Array.from({ length: count }, (_, index) => ({
    id: `TEST-${category}-${index}`,
    date: new Date(now + (index + 1) * 60_000).toISOString(),
    channel: "sklep" as const,
    product,
    text: "wiadomość testowa",
    status: "nowa" as const,
    category,
    origin: "dodana" as const,
  }));
}

describe("dane demo", () => {
  it("mają 206 wiadomości i 12 produktów z rekomendacjami", () => {
    expect(data.messages).toHaveLength(206);
    expect(data.products).toHaveLength(12);
    for (const product of data.products) expect(data.insights[product.id]).toBeDefined();
  });

  it("liczby są spójne między rankingiem, przeglądem i wykresem", () => {
    const rows = buildProductRows(data.messages, data.insights);
    const summary = summarize(data.messages);
    const series = buildTimeSeries(data.messages, now);

    const rowsTotal = rows.reduce((sum, row) => sum + row.total, 0);
    const seriesTotal = series.reduce((sum, bucket) => sum + bucket.total, 0);
    const categoriesTotal = Object.values(summary.byCategory).reduce((sum, value) => sum + value, 0);

    expect(rowsTotal).toBe(206);
    expect(summary.total).toBe(206);
    expect(seriesTotal).toBe(206);
    expect(categoriesTotal).toBe(206);

    for (const row of rows) {
      const perCategory = Object.values(row.byCategory).reduce((sum, value) => sum + value, 0);
      expect(perCategory).toBe(row.total);
    }
  });

  it("bez wiadomości z sesji każda rekomendacja pochodzi z danych demo", () => {
    for (const row of buildProductRows(data.messages, data.insights)) {
      expect(row.recommendation?.updated).toBe(false);
      expect(row.main?.category).toBe(data.insights[row.product.id].mainCause);
    }
  });

  it("filtry kanału i okresu zawężają dane", () => {
    const email = applyFilters(data.messages, { channel: "email", period: "all" }, now);
    const last30 = applyFilters(data.messages, { channel: "all", period: "30" }, now);
    expect(email.length).toBeGreaterThan(0);
    expect(email.length).toBeLessThan(206);
    expect(email.every((message) => message.channel === "email")).toBe(true);
    expect(last30.length).toBeGreaterThan(0);
    expect(last30.length).toBeLessThan(206);
  });
});

describe("zmiana rekomendacji", () => {
  const sweater = "SWT-LAN-03"; // jakość 5, status 4

  it("pojedyncza wiadomość nie zmienia wniosków", () => {
    const messages = [...data.messages, ...addMessages(sweater, "status_przesylki", 1)];
    const row = buildProductRows(messages, data.insights).find((item) => item.product.id === sweater)!;
    expect(row.main?.category).toBe("jakosc_reklamacja");
    expect(row.recommendation?.updated).toBe(false);
    expect(neededToShift(row, "status_przesylki")).toBe(5 + SHIFT_LEAD - 5);
  });

  it(`zmiana następuje, gdy inna przyczyna wyprzedzi główną o ${SHIFT_LEAD}`, () => {
    const before = buildProductRows(data.messages, data.insights).find(
      (item) => item.product.id === sweater,
    )!;
    const needed = neededToShift(before, "rozmiar");

    const almost = [...data.messages, ...addMessages(sweater, "rozmiar", needed - 1)];
    const rowAlmost = buildProductRows(almost, data.insights).find((item) => item.product.id === sweater)!;
    expect(rowAlmost.recommendation?.updated).toBe(false);

    const enough = [...data.messages, ...addMessages(sweater, "rozmiar", needed)];
    const row = buildProductRows(enough, data.insights).find((item) => item.product.id === sweater)!;
    expect(row.main?.category).toBe("rozmiar");
    expect(row.recommendation?.updated).toBe(true);
    expect(row.recommendation?.previous?.cause).toBe("jakosc_reklamacja");
    expect(row.recommendation?.headline).not.toBe(data.insights[sweater].headline);
  });

  it("przyczyna inne nigdy nie zostaje główną", () => {
    const messages = [...data.messages, ...addMessages(sweater, "inne", 30)];
    const row = buildProductRows(messages, data.insights).find((item) => item.product.id === sweater)!;
    expect(row.main?.category).toBe("jakosc_reklamacja");
  });

  it("szacunek do uniknięcia nie przekracza liczby wiadomości przyczyny", () => {
    for (const row of buildProductRows(data.messages, data.insights)) {
      expect(row.avoidable).toBeGreaterThanOrEqual(0);
      expect(row.avoidable).toBeLessThanOrEqual(row.byCategory[row.main!.category]);
    }
  });
});

describe("podpowiedzi w polu treści", async () => {
  const { placeholderFor } = await import("@/lib/placeholders");
  it("każdy produkt ma własną podpowiedź", () => {
    const texts = data.products.map((product) => placeholderFor(product.id));
    expect(new Set(texts).size).toBe(data.products.length);
    expect(texts.every((text) => text.startsWith("Na przykład: "))).toBe(true);
  });
});
