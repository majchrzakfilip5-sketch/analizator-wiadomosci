import { CATEGORY_IDS, COMPLAINT_CATEGORIES } from "@/lib/categories";
import { templateFor } from "@/lib/recommendations";
import type { AnalyzedMessage, CategoryId, Channel, ProductInsight, ProductRef } from "@/lib/sources/types";

export type Period = "30" | "90" | "all";

export interface Filters {
  channel: Channel | "all";
  period: Period;
}

export const DEFAULT_FILTERS: Filters = { channel: "all", period: "all" };

export function emptyCounts(): Record<CategoryId, number> {
  return {
    uszkodzenie_transport: 0,
    rozmiar: 0,
    status_przesylki: 0,
    parametry: 0,
    jakosc_reklamacja: 0,
    inne: 0,
  };
}

export function applyFilters(messages: AnalyzedMessage[], filters: Filters, now: number): AnalyzedMessage[] {
  const limit =
    filters.period === "all" ? null : now - Number(filters.period) * 24 * 60 * 60 * 1000;

  return messages.filter((message) => {
    if (filters.channel !== "all" && message.channel !== filters.channel) return false;
    if (limit !== null && Date.parse(message.date) < limit) return false;
    return true;
  });
}

export function countByCategory(messages: AnalyzedMessage[]): Record<CategoryId, number> {
  const counts = emptyCounts();
  for (const message of messages) counts[message.category] += 1;
  return counts;
}

export interface CauseShare {
  category: CategoryId;
  count: number;
  share: number;
}

export function rankCauses(counts: Record<CategoryId, number>, total: number): CauseShare[] {
  return CATEGORY_IDS.map((category) => ({
    category,
    count: counts[category],
    share: total > 0 ? counts[category] / total : 0,
  }))
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count);
}

export interface Summary {
  total: number;
  complaints: number;
  complaintShare: number;
  topCause: CauseShare | null;
  byCategory: Record<CategoryId, number>;
  productsWithMessages: number;
}

export function summarize(messages: AnalyzedMessage[]): Summary {
  const byCategory = countByCategory(messages);
  const total = messages.length;
  const complaints = COMPLAINT_CATEGORIES.reduce((sum, category) => sum + byCategory[category], 0);
  const causes = rankCauses(byCategory, total);
  const products = new Set(messages.map((message) => message.product.id));

  return {
    total,
    complaints,
    complaintShare: total > 0 ? complaints / total : 0,
    topCause: causes[0] ?? null,
    byCategory,
    productsWithMessages: products.size,
  };
}

/**
 * O ile wiadomości inna przyczyna musi wyprzedzić obecną główną, żeby zmienić
 * rekomendację. Pojedyncza wiadomość nie zmienia wniosków.
 */
export const SHIFT_LEAD = 3;

export interface Recommendation {
  cause: CategoryId;
  headline: string;
  text: string;
  reductionFactor: number;
  /** true, gdy wiadomości z sesji zmieniły główną przyczynę względem danych demo. */
  updated: boolean;
  previous: { cause: CategoryId; headline: string } | null;
}

export interface ProductRow {
  product: ProductRef;
  total: number;
  byCategory: Record<CategoryId, number>;
  causes: CauseShare[];
  /** Główna przyczyna, na której opiera się rekomendacja. */
  main: CauseShare | null;
  insight: ProductInsight | null;
  recommendation: Recommendation | null;
  /** Najsilniejsza inna przyczyna i ile wiadomości brakuje jej do zmiany rekomendacji. */
  challenger: { category: CategoryId; count: number; needed: number } | null;
  added: number;
  avoidable: number;
}

/** Ile wiadomości danej przyczyny brakuje, żeby zmieniła rekomendację. 0 = już jest główną. */
export function neededToShift(row: ProductRow, category: CategoryId): number {
  if (!row.main || category === row.main.category) return 0;
  if (category === "inne") return Infinity;
  return Math.max(1, row.main.count + SHIFT_LEAD - row.byCategory[category]);
}

function topChallenger(counts: Record<CategoryId, number>, main: CategoryId): CategoryId | null {
  let best: CategoryId | null = null;
  for (const category of CATEGORY_IDS) {
    if (category === main || category === "inne") continue;
    if (best === null || counts[category] > counts[best]) best = category;
  }
  return best;
}

/**
 * Główna przyczyna z histerezą. Punktem wyjścia są dane demo i rekomendacja
 * policzona z góry. Wiadomości z sesji są dokładane po kolei i zmieniają główną
 * przyczynę dopiero wtedy, gdy inna wyprzedzi ją o SHIFT_LEAD wiadomości.
 */
function resolveMainCause(items: AnalyzedMessage[], insight: ProductInsight | null): CategoryId {
  const demo = items.filter((message) => message.origin === "demo");
  const added = items
    .filter((message) => message.origin === "dodana")
    .sort((a, b) => Date.parse(a.date) - Date.parse(b.date));

  const counts = countByCategory(demo);
  let main: CategoryId =
    insight?.mainCause ?? rankCauses(counts, demo.length)[0]?.category ?? added[0]?.category ?? "inne";

  for (const message of added) {
    counts[message.category] += 1;
    const challenger = topChallenger(counts, main);
    if (challenger && counts[challenger] >= counts[main] + SHIFT_LEAD) main = challenger;
  }

  return main;
}

export function buildProductRows(
  messages: AnalyzedMessage[],
  insights: Record<string, ProductInsight>,
): ProductRow[] {
  const groups = new Map<string, { product: ProductRef; items: AnalyzedMessage[] }>();

  for (const message of messages) {
    const entry = groups.get(message.product.id);
    if (entry) {
      entry.items.push(message);
    } else {
      groups.set(message.product.id, { product: message.product, items: [message] });
    }
  }

  const rows: ProductRow[] = [];

  for (const { product, items } of groups.values()) {
    const byCategory = countByCategory(items);
    const causes = rankCauses(byCategory, items.length);
    const insight = insights[product.id] ?? null;
    const mainCause = resolveMainCause(items, insight);
    const main: CauseShare = {
      category: mainCause,
      count: byCategory[mainCause],
      share: items.length > 0 ? byCategory[mainCause] / items.length : 0,
    };

    let recommendation: Recommendation;
    if (insight && insight.mainCause === mainCause) {
      recommendation = {
        cause: mainCause,
        headline: insight.headline,
        text: insight.recommendation,
        reductionFactor: insight.reductionFactor,
        updated: false,
        previous: null,
      };
    } else {
      const template = templateFor(mainCause, product.department);
      recommendation = {
        cause: mainCause,
        ...template,
        updated: insight !== null,
        previous: insight ? { cause: insight.mainCause, headline: insight.headline } : null,
      };
    }

    const challengerId = topChallenger(byCategory, mainCause);
    const challenger =
      challengerId && byCategory[challengerId] > 0
        ? {
            category: challengerId,
            count: byCategory[challengerId],
            needed: Math.max(1, main.count + SHIFT_LEAD - byCategory[challengerId]),
          }
        : null;

    rows.push({
      product,
      total: items.length,
      byCategory,
      causes,
      main,
      insight,
      recommendation,
      challenger,
      added: items.filter((message) => message.origin === "dodana").length,
      avoidable: Math.round(byCategory[mainCause] * recommendation.reductionFactor),
    });
  }

  return rows.sort((a, b) => b.total - a.total || a.product.name.localeCompare(b.product.name, "pl"));
}

export interface TimeBucket {
  start: string;
  label: string;
  total: number;
  byCategory: Record<CategoryId, number>;
}

/** Tygodniowe koszyki od poniedziałku, w zakresie przekazanych wiadomości. */
export function buildTimeSeries(messages: AnalyzedMessage[], now: number): TimeBucket[] {
  if (messages.length === 0) return [];

  const times = messages.map((message) => Date.parse(message.date));
  const first = Math.min(...times);
  const last = Math.max(...times, now);

  const start = startOfWeek(first);
  const buckets: TimeBucket[] = [];
  const index = new Map<number, TimeBucket>();

  for (let cursor = start; cursor <= last; cursor += 7 * 86400000) {
    const bucket: TimeBucket = {
      start: new Date(cursor).toISOString(),
      label: formatDayMonth(cursor),
      total: 0,
      byCategory: emptyCounts(),
    };
    buckets.push(bucket);
    index.set(cursor, bucket);
  }

  for (const message of messages) {
    const key = startOfWeek(Date.parse(message.date));
    const bucket = index.get(key);
    if (!bucket) continue;
    bucket.total += 1;
    bucket.byCategory[message.category] += 1;
  }

  return buckets;
}

function startOfWeek(timestamp: number): number {
  const date = new Date(timestamp);
  const day = (date.getUTCDay() + 6) % 7;
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() - day);
}

const MONTHS_SHORT = ["sty", "lut", "mar", "kwi", "maj", "cze", "lip", "sie", "wrz", "paź", "lis", "gru"];

function formatDayMonth(timestamp: number): string {
  const date = new Date(timestamp);
  return `${date.getUTCDate()} ${MONTHS_SHORT[date.getUTCMonth()]}`;
}

export function formatDate(iso: string): string {
  const date = new Date(iso);
  return `${String(date.getUTCDate()).padStart(2, "0")}.${String(date.getUTCMonth() + 1).padStart(2, "0")}.${date.getUTCFullYear()}`;
}

export function formatPercent(value: number, digits = 0): string {
  return `${(value * 100).toFixed(digits).replace(".", ",")}%`;
}

export function formatNumber(value: number): string {
  return value.toLocaleString("pl-PL");
}

/** Odmiana rzeczownika po liczbie. */
export function plural(count: number, one: string, few: string, many: string): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (count === 1) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return few;
  return many;
}
