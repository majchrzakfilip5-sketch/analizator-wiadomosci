/**
 * Warstwa źródeł danych.
 *
 * Każde źródło wiadomości (marketplace, skrzynka e-mail, sklep) implementuje
 * ten sam interfejs i zwraca wiadomości w jednym, znormalizowanym formacie.
 * Reszta aplikacji nie wie, skąd dane pochodzą.
 */

export type Channel = "marketplace" | "email" | "sklep";

export type MessageStatus = "nowa" | "w_toku" | "zamknieta";

export type CategoryId =
  | "uszkodzenie_transport"
  | "rozmiar"
  | "status_przesylki"
  | "parametry"
  | "jakosc_reklamacja"
  | "inne";

export type Department = "odziez" | "elektronika";

export interface ProductRef {
  id: string;
  name: string;
  department: Department;
}

/** Znormalizowana wiadomość: id, data, kanał, produkt, treść, status. */
export interface NormalizedMessage {
  id: string;
  date: string;
  channel: Channel;
  product: ProductRef;
  text: string;
  status: MessageStatus;
}

export interface SourceQuery {
  from?: string;
  to?: string;
  channel?: Channel;
}

export interface MessageSource {
  /** Identyfikator techniczny adaptera. */
  readonly id: string;
  /** Nazwa pokazywana w interfejsie. */
  readonly label: string;
  fetchProducts(): Promise<ProductRef[]>;
  fetchMessages(query?: SourceQuery): Promise<NormalizedMessage[]>;
  /**
   * Kategorie policzone wcześniej po stronie źródła, jeśli są dostępne.
   * Adapter bez własnej klasyfikacji zwraca pusty obiekt, a kategorię
   * uzupełnia klasyfikator.
   */
  fetchClassifications(): Promise<Record<string, CategoryId>>;
}

/** Wiadomość po przypisaniu przyczyny. */
export interface AnalyzedMessage extends NormalizedMessage {
  category: CategoryId;
  origin: "demo" | "dodana";
}

export interface ProductInsight {
  mainCause: CategoryId;
  headline: string;
  recommendation: string;
  reductionFactor: number;
}
