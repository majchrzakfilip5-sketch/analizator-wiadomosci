/**
 * Jedyny moduł, który rozmawia z modelem AI.
 *
 * Dostawca jest ustawiany adresem bazowym i nazwą modelu, więc zmiana
 * dostawcy to zmiana dwóch zmiennych środowiskowych i ewentualnie
 * funkcji buildClient. Reszta aplikacji korzysta tylko z classifyMessage.
 */

import OpenAI from "openai";
import { z } from "zod";
import { CATEGORIES } from "@/lib/categories";
import { MAX_TEXT_LENGTH, MIN_TEXT_LENGTH } from "@/lib/ai/limits";
import type { CategoryId } from "@/lib/sources/types";


export { MAX_TEXT_LENGTH, MIN_TEXT_LENGTH };

const BASE_URL = process.env.AI_BASE_URL ?? "https://api.deepseek.com";
const MODEL = process.env.AI_MODEL ?? "deepseek-chat";
const TIMEOUT_MS = Number(process.env.AI_TIMEOUT_MS ?? 12_000);

export class AiNotConfiguredError extends Error {
  constructor() {
    super("Brak klucza API modelu AI.");
    this.name = "AiNotConfiguredError";
  }
}

export class AiUnavailableError extends Error {
  constructor(message = "Model AI nie odpowiedział.") {
    super(message);
    this.name = "AiUnavailableError";
  }
}

export function isAiConfigured(): boolean {
  return Boolean(process.env.DEEPSEEK_API_KEY);
}

function buildClient(): OpenAI {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) throw new AiNotConfiguredError();
  return new OpenAI({ apiKey, baseURL: BASE_URL, timeout: TIMEOUT_MS, maxRetries: 1 });
}

const resultSchema = z.object({
  kategoria: z.enum([
    "uszkodzenie_transport",
    "rozmiar",
    "status_przesylki",
    "parametry",
    "jakosc_reklamacja",
    "inne",
  ]),
  pewnosc: z.enum(["wysoka", "niska"]),
  uzasadnienie: z.string().min(1).max(400),
  wskazowka: z.string().min(1).max(600),
});

export interface ClassifyInput {
  text: string;
  productName: string;
  channelLabel: string;
}

export interface ClassifyResult {
  category: CategoryId;
  confidence: "wysoka" | "niska";
  reason: string;
  tip: string;
}

const CATEGORY_LIST = CATEGORIES.map((item) => `- ${item.id}: ${item.label}`).join("\n");

const SYSTEM_PROMPT = `Jesteś analitykiem obsługi klienta w sklepie internetowym z odzieżą i elektroniką.
Dostajesz jedną wiadomość od klienta. Przypisujesz jej dokładnie jedną przyczynę z listy:
${CATEGORY_LIST}

Zasady przypisywania:
- Pytanie o to, gdzie jest paczka lub kiedy dotrze, to status_przesylki, nawet jeśli klient jest zdenerwowany.
- Produkt uszkodzony w drodze do klienta to uszkodzenie_transport, a wada ujawniona w użytkowaniu to jakosc_reklamacja.
- Otrzymanie innego produktu niż zamówiony to też jakosc_reklamacja, nie parametry.
- Pytanie przed zakupem o wymiary, rozmiarówkę lub dopasowanie to rozmiar.
- Pytanie o dane techniczne, zgodność lub zawartość zestawu to parametry.
- Kategorię inne wybierasz tylko wtedy, gdy żadna inna nie pasuje.

Zasada nadrzędna, ważniejsza od powyższych:
Jeśli wiadomość jest za krótka, urwana albo wieloznaczna i nie da się z niej rzetelnie ustalić
przyczyny, ustaw "pewnosc": "niska". Wtedy wybierz kategorię inne, w "uzasadnienie" napisz wprost,
czego w wiadomości brakuje, a w "wskazowka" napisz, o co dopytać klienta.
Nie wymyślaj wtedy żadnej zmiany w produkcie, opisie ani pakowaniu.
Lepiej przyznać, że danych jest za mało, niż zgadywać.
W pozostałych przypadkach ustaw "pewnosc": "wysoka".

Odpowiadasz wyłącznie obiektem JSON o polach:
"kategoria" (jedna z wartości z listy),
"pewnosc" ("wysoka" albo "niska"),
"uzasadnienie" (jedno zdanie po polsku, maksymalnie 20 słów),
"wskazowka" (jedno lub dwa zdania po polsku: przy wysokiej pewności co sklep ma zmienić w produkcie,
opisie oferty, zdjęciach lub pakowaniu, żeby takich wiadomości było mniej, konkretnie i bez ogólników;
przy niskiej pewności o co dopytać klienta).
Nie używaj emotikon ani myślników w treści.`;

export async function classifyMessage(input: ClassifyInput): Promise<ClassifyResult> {
  const client = buildClient();

  const userPrompt = [
    `Produkt: ${input.productName}`,
    `Kanał: ${input.channelLabel}`,
    "Wiadomość klienta:",
    input.text,
  ].join("\n");

  let raw: string | null | undefined;

  try {
    const completion = await client.chat.completions.create({
      model: MODEL,
      max_tokens: 500,
      temperature: 0,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
    });
    raw = completion.choices[0]?.message?.content;
  } catch (error) {
    throw new AiUnavailableError(error instanceof Error ? error.message : undefined);
  }

  if (!raw) throw new AiUnavailableError("Model AI zwrócił pustą odpowiedź.");

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(raw);
  } catch {
    throw new AiUnavailableError("Odpowiedź modelu AI nie była poprawnym JSON.");
  }

  const parsed = resultSchema.safeParse(parsedJson);
  if (!parsed.success) {
    throw new AiUnavailableError("Odpowiedź modelu AI miała nieoczekiwany kształt.");
  }

  return {
    category: parsed.data.kategoria,
    confidence: parsed.data.pewnosc,
    reason: parsed.data.uzasadnienie.trim(),
    tip: parsed.data.wskazowka.trim(),
  };
}
