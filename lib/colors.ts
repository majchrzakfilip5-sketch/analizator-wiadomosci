import type { CategoryId } from "@/lib/sources/types";

/**
 * Paleta kategorii dla ciemnego tła. Kolejność kolorów jest sprawdzona pod
 * kątem rozróżnialności, także przy zaburzeniach widzenia barw, dlatego
 * przypisanie koloru do kategorii nie zmienia się między widokami.
 */
export const CATEGORY_COLORS: Record<CategoryId, string> = {
  uszkodzenie_transport: "#c9743f",
  rozmiar: "#2f9e7e",
  status_przesylki: "#a86bb5",
  parametry: "#c58d3e",
  jakosc_reklamacja: "#d9566f",
  inne: "#9aa33c",
};

export const SURFACE = "#161918";
export const GRID = "#252a28";
export const AXIS_TEXT = "#848c88";
export const ACCENT = "#e6b450";

/** Neutralny kolor dla pojedynczej serii bez tożsamości kategorii. */
export const NEUTRAL_MARK = "#8d938f";
