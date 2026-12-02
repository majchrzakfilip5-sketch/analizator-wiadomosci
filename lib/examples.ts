import type { Channel } from "@/lib/sources/types";

export interface Example {
  id: string;
  productId: string;
  channel: Channel;
  text: string;
}

/** Gotowe wiadomości do panelu na żywo. Nie występują w danych demo. */
export const EXAMPLES: Example[] = [
  {
    id: "p1",
    productId: "KRT-NORD-01",
    channel: "marketplace",
    text: "Mam 182 cm wzrostu i 98 cm w klatce. Na zdjęciach kurtka wygląda krótko, a w tabeli nie ma długości. Brać L czy XL?",
  },
  {
    id: "p2",
    productId: "SLU-AUR-07",
    channel: "email",
    text: "Paczka przyszła w zwykłej kopercie i pudełko było zgniecione. Etui ma pęknięty zawias, proszę o wymianę.",
  },
  {
    id: "p3",
    productId: "LAD-PWC-08",
    channel: "marketplace",
    text: "Czy ta ładowarka uruchomi laptopa, który wymaga 20 V i 3 A, jeśli w drugim porcie będzie telefon?",
  },
  {
    id: "p4",
    productId: "MON-VIS-09",
    channel: "sklep",
    text: "Monitor dojechał z wgniecionym narożnikiem, karton był przebity z boku. Co dalej z reklamacją?",
  },
  {
    id: "p5",
    productId: "SWT-LAN-03",
    channel: "email",
    text: "Sweter po pierwszym praniu w 30 stopniach zmechował się na rękawach. Prałam zgodnie z metką.",
  },
  {
    id: "p6",
    productId: "BUT-VRT-04",
    channel: "marketplace",
    text: "Noszę 44 i mam szeroką stopę. Ile centymetrów ma wkładka w tym rozmiarze i czy cholewka jest wąska?",
  },
  {
    id: "p7",
    productId: "PWB-VOL-10",
    channel: "marketplace",
    text: "Lecę samolotem i linia pyta o watogodziny. Ile ich ma ten powerbank i ile wynosi realna pojemność?",
  },
  {
    id: "p8",
    productId: "SMW-PLS-11",
    channel: "sklep",
    text: "Zegarek rozłącza się z telefonem kilka razy dziennie i nie pokazuje powiadomień. Mam Androida 13.",
  },
  {
    id: "p9",
    productId: "SPD-RIV-02",
    channel: "marketplace",
    text: "Gdzie jest moja paczka? Zamówienie złożyłem sześć dni temu, status nadal w przygotowaniu.",
  },
  {
    id: "p10",
    productId: "SUK-MIL-05",
    channel: "marketplace",
    text: "Jaki wzrost ma modelka ze zdjęć i w jakim rozmiarze pozuje? Mam 158 cm i nie wiem, czy sukienka nie będzie za długa.",
  },
  {
    id: "p11",
    productId: "KSZ-OXF-06",
    channel: "email",
    text: "Guzik przy kołnierzu odpadł po drugim noszeniu. Chciałbym zgłosić reklamację i dostać nową koszulę.",
  },
  {
    id: "p12",
    productId: "LMP-LUM-12",
    channel: "marketplace",
    text: "Ile lumenów ma najwyższy tryb i jaka jest temperatura barwowa trybu do czytania?",
  },
  {
    id: "p13",
    productId: "SLU-AUR-07",
    channel: "marketplace",
    text: "Czy mogę podłączyć te słuchawki jednocześnie do laptopa i telefonu i przełączać się między nimi?",
  },
  {
    id: "p14",
    productId: "KRT-NORD-01",
    channel: "email",
    text: "Kurtka przemokła po dwudziestu minutach deszczu, a w opisie jest informacja o wodoodporności.",
  },
  {
    id: "p15",
    productId: "MON-VIS-09",
    channel: "email",
    text: "Czy wystawicie fakturę na firmę, jeśli zamówienie złożyłem jako osoba prywatna?",
  },
];
