import type { CategoryId, Channel, MessageStatus } from "@/lib/sources/types";

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  short: string;
}

export const CATEGORIES: CategoryMeta[] = [
  { id: "uszkodzenie_transport", label: "Uszkodzenie w transporcie", short: "Transport" },
  { id: "rozmiar", label: "Rozmiar i dopasowanie", short: "Rozmiar" },
  { id: "status_przesylki", label: "Status przesyłki", short: "Status" },
  { id: "parametry", label: "Pytanie o parametry", short: "Parametry" },
  { id: "jakosc_reklamacja", label: "Jakość i reklamacja", short: "Jakość" },
  { id: "inne", label: "Inne", short: "Inne" },
];

export const CATEGORY_IDS: CategoryId[] = CATEGORIES.map((item) => item.id);

const CATEGORY_MAP = new Map(CATEGORIES.map((item) => [item.id, item]));

export function categoryLabel(id: CategoryId): string {
  return CATEGORY_MAP.get(id)?.label ?? "Inne";
}

export function categoryShort(id: CategoryId): string {
  return CATEGORY_MAP.get(id)?.short ?? "Inne";
}

export function isCategoryId(value: string): value is CategoryId {
  return CATEGORY_MAP.has(value as CategoryId);
}

/** Kategorie liczone jako reklamacje: wada produktu i szkoda w transporcie. */
export const COMPLAINT_CATEGORIES: CategoryId[] = ["jakosc_reklamacja", "uszkodzenie_transport"];

export const CHANNELS: { id: Channel; label: string }[] = [
  { id: "marketplace", label: "Marketplace" },
  { id: "email", label: "E-mail" },
  { id: "sklep", label: "Sklep" },
];

export function channelLabel(id: Channel): string {
  return CHANNELS.find((item) => item.id === id)?.label ?? id;
}

export const STATUS_LABELS: Record<MessageStatus, string> = {
  nowa: "Nowa",
  w_toku: "W toku",
  zamknieta: "Zamknięta",
};

export const DEPARTMENT_LABELS: Record<string, string> = {
  odziez: "Odzież",
  elektronika: "Elektronika",
};
