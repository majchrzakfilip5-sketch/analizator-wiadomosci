/**
 * Adapter DemoSource.
 *
 * Czyta przygotowany plik JSON w formacie odpowiedzi API marketplace'u
 * i mapuje go na znormalizowany format aplikacji. Prawdziwy adapter
 * (marketplace, skrzynka e-mail, sklep) podmienia tylko to mapowanie.
 */

import rawPayload from "@/data/demo-messages.json";
import rawInsights from "@/data/insights.json";
import { isCategoryId } from "@/lib/categories";
import type {
  CategoryId,
  Channel,
  MessageSource,
  MessageStatus,
  NormalizedMessage,
  ProductInsight,
  ProductRef,
  SourceQuery,
  Department,
} from "@/lib/sources/types";

/** Kształt odpowiedzi API, z którego czyta adapter. */
interface ApiOffer {
  sku: string;
  title: string;
  department: string;
}

interface ApiMessage {
  message_id: string;
  created_at: string;
  channel_code: string;
  offer: ApiOffer;
  body: string;
  state: string;
  classification?: { category: string; confidence: number; model_revision: string };
}

interface ApiResponse {
  provider: string;
  api_version: string;
  generated_at: string;
  catalog: ApiOffer[];
  data: ApiMessage[];
}

const CHANNEL_BY_CODE: Record<string, Channel> = {
  MARKETPLACE: "marketplace",
  EMAIL: "email",
  SHOP: "sklep",
};

const STATUS_BY_STATE: Record<string, MessageStatus> = {
  NEW: "nowa",
  IN_PROGRESS: "w_toku",
  CLOSED: "zamknieta",
};

function toDepartment(value: string): Department {
  return value === "elektronika" ? "elektronika" : "odziez";
}

function mapOffer(offer: ApiOffer): ProductRef {
  return { id: offer.sku, name: offer.title, department: toDepartment(offer.department) };
}

function mapMessage(item: ApiMessage): NormalizedMessage {
  return {
    id: item.message_id,
    date: item.created_at,
    channel: CHANNEL_BY_CODE[item.channel_code] ?? "marketplace",
    product: mapOffer(item.offer),
    text: item.body,
    status: STATUS_BY_STATE[item.state] ?? "nowa",
  };
}

function matches(message: NormalizedMessage, query?: SourceQuery): boolean {
  if (!query) return true;
  if (query.channel && message.channel !== query.channel) return false;
  if (query.from && message.date < query.from) return false;
  if (query.to && message.date > query.to) return false;
  return true;
}

const payload = rawPayload as ApiResponse;

export class DemoSource implements MessageSource {
  readonly id = "demo";
  readonly label = "Dane demo";

  /** Mapowanie jest synchroniczne, więc widoki startowe nie czekają na dane. */
  readProducts(): ProductRef[] {
    return payload.catalog.map(mapOffer);
  }

  readMessages(query?: SourceQuery): NormalizedMessage[] {
    return payload.data.map(mapMessage).filter((message) => matches(message, query));
  }

  readClassifications(): Record<string, CategoryId> {
    const result: Record<string, CategoryId> = {};
    for (const item of payload.data) {
      const category = item.classification?.category;
      if (category && isCategoryId(category)) {
        result[item.message_id] = category;
      }
    }
    return result;
  }

  async fetchProducts(): Promise<ProductRef[]> {
    return this.readProducts();
  }

  async fetchMessages(query?: SourceQuery): Promise<NormalizedMessage[]> {
    return this.readMessages(query);
  }

  async fetchClassifications(): Promise<Record<string, CategoryId>> {
    return this.readClassifications();
  }
}

export const demoSource = new DemoSource();

export const demoInsights = (rawInsights as { products: Record<string, ProductInsight> }).products;

export const demoMeta = {
  provider: payload.provider,
  generatedAt: payload.generated_at,
  total: payload.data.length,
};
