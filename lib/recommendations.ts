import type { CategoryId, Department } from "@/lib/sources/types";

/**
 * Rekomendacje zapasowe dla każdej przyczyny. Używane, gdy wiadomości dodane
 * w sesji zmienią główną przyczynę produktu i rekomendacja policzona z góry
 * przestaje do niej pasować. W wersji docelowej tekst generowałby model AI
 * na podstawie nowych wiadomości.
 */

export interface RecommendationTemplate {
  headline: string;
  text: string;
  reductionFactor: number;
}

type Templates = Record<CategoryId, RecommendationTemplate | Record<Department, RecommendationTemplate>>;

const TEMPLATES: Templates = {
  rozmiar: {
    odziez: {
      headline: "Dodaj wymiary w centymetrach",
      text: "Klienci nie wiedzą, jak produkt leży na sylwetce. Dodaj tabelę wymiarów w centymetrach dla każdego rozmiaru, opis kroju i wzrost modela na zdjęciach.",
      reductionFactor: 0.5,
    },
    elektronika: {
      headline: "Podaj wymiary i zakres regulacji",
      text: "Klienci pytają, czy produkt będzie pasował. Dodaj wymiary i wagę, zdjęcie pokazujące skalę oraz zakres regulacji, na przykład obwód paska albo rozstaw pałąka.",
      reductionFactor: 0.5,
    },
  },
  uszkodzenie_transport: {
    headline: "Wzmocnij opakowanie wysyłkowe",
    text: "Produkt dociera uszkodzony. Sprawdź, jak jest pakowany: karton zamiast koperty, wypełniacz, oznaczenie paczki jako delikatnej. W opisie wskaż, jak zgłosić szkodę przy odbiorze.",
    reductionFactor: 0.5,
  },
  status_przesylki: {
    headline: "Informuj o wysyłce, zanim klient zapyta",
    text: "Klienci pytają, gdzie jest paczka. To sprawa procesu, a nie samego produktu: wysyłaj automatycznie numer śledzenia, podaj realny termin wysyłki na karcie produktu i uprzedzaj o opóźnieniach.",
    reductionFactor: 0.6,
  },
  parametry: {
    odziez: {
      headline: "Uzupełnij opis materiału",
      text: "Klienci dopytują o skład, grubość i pielęgnację. Dodaj skład materiału, gramaturę, instrukcję prania i zdjęcia tkaniny z bliska.",
      reductionFactor: 0.55,
    },
    elektronika: {
      headline: "Uzupełnij specyfikację",
      text: "Klienci dopytują o parametry, których brakuje w opisie. Dodaj pełną tabelę specyfikacji, listę zgodnych urządzeń i odpowiedzi na najczęstsze pytania na karcie produktu.",
      reductionFactor: 0.55,
    },
  },
  jakosc_reklamacja: {
    headline: "Sprawdź partię i porównaj z opisem",
    text: "Przybywa reklamacji jakości. Sprawdź partię towaru u dostawcy, porównaj zgłoszenia z opisem i zdjęciami w ofercie i upewnij się, że oferta nie obiecuje więcej, niż produkt daje.",
    reductionFactor: 0.4,
  },
  inne: {
    headline: "Przejrzyj wiadomości ręcznie",
    text: "Wiadomości nie układają się w jedną przyczynę. Przejrzyj je ręcznie i sprawdź, czy nie brakuje kategorii, która lepiej opisuje problem.",
    reductionFactor: 0,
  },
};

export function templateFor(cause: CategoryId, department: Department): RecommendationTemplate {
  const entry = TEMPLATES[cause];
  return "headline" in entry ? entry : entry[department];
}
