/** Podpowiedź w polu treści, dopasowana do wybranego produktu. */
const PLACEHOLDERS: Record<string, string> = {
  "KRT-NORD-01":
    "zamówiłam rozmiar M, a rękawy są o kilka centymetrów za krótkie. W tabeli nie było ich długości.",
  "SPD-RIV-02":
    "noszę 32 w pasie, a te jeansy są wyraźnie ciaśniejsze niż inne w tym rozmiarze.",
  "SWT-LAN-03": "po pierwszym praniu sweter zaczął się mechacić i zrobił się mniejszy.",
  "BUT-VRT-04":
    "czy te buty pasują na szerszą stopę? Zwykle noszę 43, ale w niektórych modelach potrzebuję 44.",
  "SUK-MIL-05":
    "jaką długość ma sukienka w rozmiarze S? Mam 165 cm wzrostu i nie wiem, czy zakryje kolana.",
  "KSZ-OXF-06": "koszula w rozmiarze L jest za szeroka w ramionach, a rękawy są za krótkie.",
  "SLU-AUR-07": "etui słuchawek przyszło pęknięte, a karton był zgnieciony w rogu.",
  "LAD-PWC-08":
    "czy ta ładowarka naładuje laptopa wymagającego 65 W, jeśli w drugim porcie będzie telefon?",
  "MON-VIS-09": "monitor dotarł z pękniętą matrycą, a karton był rozdarty z boku.",
  "PWB-VOL-10":
    "czy ten powerbank można zabrać do samolotu i czy naładuje laptopa przez USB-C?",
  "SMW-PLS-11": "czy zegarek działa z iPhone'em i pokazuje powiadomienia z komunikatorów?",
  "LMP-LUM-12":
    "zamówienie złożyłem tydzień temu i nadal nie mam numeru przesyłki. Kiedy wyślecie lampkę?",
};

const FALLBACK = "opisz, z czym klient się zgłasza, na przykład pytanie o parametry albo reklamację.";

export function placeholderFor(productId: string): string {
  return `Na przykład: ${PLACEHOLDERS[productId] ?? FALLBACK}`;
}
