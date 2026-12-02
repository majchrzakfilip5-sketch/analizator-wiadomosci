"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { buildDemoDataset } from "@/lib/dataset";
import type { AnalyzedMessage, ProductInsight, ProductRef } from "@/lib/sources/types";

/** Klucz z wcześniejszej wersji, w której dopisane wiadomości przeżywały odświeżenie. */
const LEGACY_STORAGE_KEY = "analizator.wiadomosci.dodane.v1";

interface DataContextValue {
  messages: AnalyzedMessage[];
  products: ProductRef[];
  insights: Record<string, ProductInsight>;
  addedCount: number;
  /** Punkt odniesienia dla filtrów okresu: data najnowszej wiadomości. */
  referenceNow: number;
  addMessage(message: Omit<AnalyzedMessage, "id" | "origin">): void;
  resetAdded(): void;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const base = useMemo(() => buildDemoDataset(), []);
  // Wiadomości dopisane w panelu żyją tylko w bieżącej sesji przeglądarki.
  // Odświeżenie strony przywraca sam zestaw demo.
  const [added, setAdded] = useState<AnalyzedMessage[]>([]);

  // Sprzątanie po wcześniejszej wersji, która zapisywała je na stałe.
  useEffect(() => {
    try {
      window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    } catch {
      // tryb prywatny albo zablokowany magazyn: nie ma czego sprzątać
    }
  }, []);

  const addMessage = useCallback((message: Omit<AnalyzedMessage, "id" | "origin">) => {
    setAdded((current) => [
      ...current,
      { ...message, id: `DODANA-${Date.now()}-${current.length + 1}`, origin: "dodana" },
    ]);
  }, []);

  const resetAdded = useCallback(() => setAdded([]), []);

  const value = useMemo<DataContextValue>(() => {
    const messages = [...base.messages, ...added].sort(
      (a, b) => Date.parse(a.date) - Date.parse(b.date),
    );
    const referenceNow = messages.length
      ? Date.parse(messages[messages.length - 1].date)
      : Date.now();

    return {
      messages,
      products: base.products,
      insights: base.insights,
      addedCount: added.length,
      referenceNow,
      addMessage,
      resetAdded,
    };
  }, [base, added, addMessage, resetAdded]);

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData(): DataContextValue {
  const value = useContext(DataContext);
  if (!value) throw new Error("useData wymaga DataProvider.");
  return value;
}
