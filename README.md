# Analizator wiadomości od klientów

Narzędzie dla sklepu internetowego. Pokazuje, które produkty generują najwięcej pytań
i reklamacji, z jakiego powodu i co w nich poprawić, żeby takich wiadomości było mniej.
Kategoryzacja wiadomości jest środkiem, a nie celem: wynikiem są wnioski o produktach.

To wersja demonstracyjna. Dane są fikcyjne, ale struktura kodu jest przygotowana pod
podłączenie prawdziwych źródeł przez API.

![Produkty do poprawy](docs/zrzut-produkty.png)

![Przegląd](docs/zrzut-przeglad.png)

![Wiadomości](docs/zrzut-wiadomosci.png)

## Widoki

| Widok | Ścieżka | Co pokazuje |
|---|---|---|
| Produkty do poprawy | `/` | Ranking produktów z paskiem rozkładu przyczyn. Kliknięcie wiersza otwiera panel ze szczegółami: liczby, rozkład przyczyn, rekomendacja i przykładowe wiadomości |
| Przegląd | `/przeglad` | Kafelki z miarami, wykres przyczyn w czasie, rozkład przyczyn i kanałów, filtr kanału i okresu |
| Wiadomości | `/wiadomosci` | Pełna baza wiadomości z filtrami po treści, przyczynie, kanale i produkcie |
| Widok produktu | `/produkt/[sku]` | Rozkład przyczyn, przykładowe wiadomości, rekomendacja |
| Kod | `/kod` | Diagram architektury i najważniejsze pliki źródłowe, wczytywane z repozytorium przy budowaniu |
| Dodaj wiadomość | `/dodaj` | Panel na żywo: AI przypisuje przyczynę, podpowiada zmianę w produkcie lub ofercie i dopisuje wiadomość do bazy na czas sesji |

Kategorie: uszkodzenie w transporcie, rozmiar i dopasowanie, status przesyłki,
pytanie o parametry, jakość i reklamacja, inne.

## Architektura: adaptery źródeł danych

Dane wchodzą do aplikacji przez jedną warstwę. Każde źródło implementuje interfejs
`MessageSource` i zwraca wiadomości w jednym, znormalizowanym formacie, więc widoki
i statystyki nie wiedzą, skąd pochodzą dane.

```
         źródła                      warstwa adapterów                  aplikacja

  plik JSON (demo)   ─────►   DemoSource        ─┐
  API marketplace'u  ─ ─ ►    MarketplaceSource ─┤                ┌─► Produkty do poprawy
  skrzynka e-mail    ─ ─ ►    EmailSource       ─┼─►  MessageSource ─► analytics.ts ─┼─► Przegląd
  baza sklepu        ─ ─ ►    ShopSource        ─┘   (jeden format)                  ├─► Widok produktu
                                                                                     └─► Dodaj wiadomość
      (─ ─ ►  nie wchodzi w skład demo)                   ▲
                                                          │
                                       panel na żywo ─────┘  (wiadomość z sesji,
                                                              kategoria z modelu AI)
```

Znormalizowana wiadomość ma zawsze te same pola:

```ts
interface NormalizedMessage {
  id: string;
  date: string;          // ISO 8601
  channel: "marketplace" | "email" | "sklep";
  product: { id: string; name: string; department: "odziez" | "elektronika" };
  text: string;
  status: "nowa" | "w_toku" | "zamknieta";
}
```

Interfejs źródła:

```ts
interface MessageSource {
  readonly id: string;
  readonly label: string;
  fetchProducts(): Promise<ProductRef[]>;
  fetchMessages(query?: SourceQuery): Promise<NormalizedMessage[]>;
  fetchClassifications(): Promise<Record<string, CategoryId>>;
}
```

W demo działa jeden adapter, `DemoSource`. Czyta `data/demo-messages.json`, czyli plik
zapisany w formacie odpowiedzi API marketplace'u (`message_id`, `created_at`,
`channel_code`, `offer`, `body`, `state`, `classification`), i mapuje go na format
powyżej. Dodanie prawdziwego źródła to napisanie klasy z tym samym interfejsem
i dopisanie jej w `lib/sources/index.ts`. Reszta aplikacji zostaje bez zmian.

Kategorie i rekomendacje dla danych demo są policzone z góry i zapisane w plikach
(`data/demo-messages.json`, `data/insights.json`), więc widoki ładują się od razu,
bez żadnego zapytania do modelu AI.

Wiadomości sprawdzone w panelu na żywo dopisują się do bazy na czas bieżącej sesji
i od razu widać je we wszystkich widokach. Odświeżenie strony oraz przycisk
„Przywróć dane demo" przywracają sam zestaw demo. W wersji docelowej ten zapis
trafiałby do bazy danych.

Pojedyncza wiadomość nie zmienia wniosków. Rekomendacja dla produktu zmienia się
dopiero wtedy, gdy inna przyczyna wyprzedzi dotychczasową główną o co najmniej
3 wiadomości (`SHIFT_LEAD` w `lib/analytics.ts`). Wtedy w miejsce rekomendacji
policzonej z góry pojawia się rekomendacja dla nowej przyczyny
(`lib/recommendations.ts`) z informacją, co się zmieniło. Panel na żywo po każdym
sprawdzeniu mówi, czy wiadomość potwierdziła główną przyczynę, czy zmieniła wnioski
i ilu wiadomości brakuje do zmiany.

### Struktura katalogów

```
app/
  page.tsx                    Produkty do poprawy (widok startowy)
  przeglad/page.tsx           Przegląd
  produkt/[id]/page.tsx       Widok produktu
  dodaj/page.tsx              Dodaj wiadomość (panel na żywo)
  wiadomosci/page.tsx         Baza wiadomości
  kod/page.tsx                Podgląd kodu w aplikacji
  api/klasyfikacja/route.ts   Serverless function: walidacja, limit zapytań, wywołanie AI
components/
  DataProvider.tsx            Baza w pamięci sesji: dane demo plus wiadomości z panelu
  charts/                     Wykresy w SVG, bez bibliotek
lib/
  sources/                    Interfejs MessageSource i adapter DemoSource
  analytics.ts                Agregacje: kafelki, ranking, szeregi czasowe, główna przyczyna
  recommendations.ts          Rekomendacje dla przyczyny, gdy wiadomości z sesji zmienią wnioski
  ai/classify.ts              Jedyne miejsce, które wywołuje model AI
  rate-limit.ts               Limit zapytań na adres IP
data/
  demo-messages.json          206 wiadomości w formacie API
  insights.json               Rekomendacje dla produktów
scripts/
  generate-demo-data.mjs      Generator danych demo
tests/                        Testy (vitest)
```

## Uruchomienie lokalne

Wymagany Node.js 20 lub nowszy.

```bash
npm install
cp .env.example .env.local      # i wpisz klucz API
npm run dev
```

Aplikacja działa na `http://localhost:3000`.

Zmienne środowiskowe:

| Zmienna | Wymagana | Domyślnie | Opis |
|---|---|---|---|
| `DEEPSEEK_API_KEY` | tak, dla panelu na żywo | brak | Klucz API dostawcy modelu |
| `AI_BASE_URL` | nie | `https://api.deepseek.com` | Adres API zgodnego z OpenAI |
| `AI_MODEL` | nie | `deepseek-chat` | Nazwa modelu |
| `AI_TIMEOUT_MS` | nie | `12000` | Limit czasu jednej próby wywołania (jest jedna ponowna próba) |
| `RATE_LIMIT_MAX` | nie | `100` | Liczba sprawdzeń na okno czasowe |
| `RATE_LIMIT_WINDOW_MS` | nie | `600000` | Długość okna w milisekundach |

Bez klucza trzy pierwsze widoki działają normalnie, a panel na żywo pokazuje czytelny
komunikat zamiast błędu.

Pozostałe polecenia:

```bash
npm run build       # build produkcyjny
npm run typecheck   # kontrola typów
npm test            # testy: spójność liczb, zmiana rekomendacji, walidacja API, limit zapytań
npm run data        # ponowne wygenerowanie danych demo
```

## Deploy na Vercel

1. Wrzuć repozytorium na GitHub. Plik `.env.local` jest w `.gitignore` i nie trafi do repo.
2. W Vercel zaimportuj projekt. Framework zostanie wykryty jako Next.js, bez dodatkowej konfiguracji.
3. W Settings > Environment Variables dodaj `DEEPSEEK_API_KEY` dla środowisk Production,
   Preview i Development.
4. Uruchom deploy. Po zmianie zmiennych środowiskowych potrzebny jest ponowny deploy.

## Kolory i dostępność

Sześć kategorii ma stałe kolory, niezależne od widoku i od kolejności w rankingu.
Paleta jest sprawdzona skryptem pod kątem pasma jasności, nasycenia, kontrastu
względem tła oraz rozróżnialności sąsiednich par, także przy zaburzeniach widzenia
barw (protanopia, deuteranopia, tritanopia). Nie ma w niej koloru niebieskiego.
Tekst drugorzędny i przygaszony przechodzi próg kontrastu WCAG AA.
Wykresy mają legendę, podpowiedzi po najechaniu i podgląd danych w tabeli, więc
informacja nigdy nie jest przekazywana wyłącznie kolorem.

## Bezpieczeństwo

- Klucz API jest tylko po stronie serwera. Nie ma go w kodzie ani w bundlu przeglądarki.
  Pliki `.env` i `.env*.local` są w `.gitignore`.
- Model jest wywoływany wyłącznie przez funkcję serverless `POST /api/klasyfikacja`.
  Przeglądarka nigdy nie łączy się z API modelu.
- Treść wiadomości jest ograniczona do 600 znaków, produkt musi pochodzić z katalogu,
  kanał z listy dozwolonych wartości.
- Limit zapytań: 100 sprawdzeń na adres IP w oknie 10 minut. Licznik jest trzymany
  w pamięci instancji, co wystarcza dla demo. Przy większym ruchu licznik powinien
  trafić do wspólnego magazynu, bo funkcje serverless skalują się poziomo.
- Przekroczony limit, brak klucza i brak odpowiedzi modelu kończą się czytelnym
  komunikatem po polsku, a nie surowym błędem.

## Zmiana dostawcy modelu AI

Cały kod wywołujący model jest w `lib/ai/classify.ts`. Dla API zgodnego z OpenAI
wystarczy zmienić `AI_BASE_URL`, `AI_MODEL` i nazwę zmiennej z kluczem. Dla innego
protokołu wymieniasz ciało funkcji `classifyMessage`, zachowując jej sygnaturę:
na wejściu treść, produkt i kanał, na wyjściu kategoria, uzasadnienie i wskazówka.

## Dane demo

206 fikcyjnych wiadomości po polsku z trzech miesięcy, z kanałów marketplace, e-mail
i sklep, dla 12 produktów ze sklepu z odzieżą i elektroniką. W danych są celowe wzorce,
na przykład kurtka z pytaniami o rozmiary, słuchawki uszkadzane w transporcie
i ładowarka z pytaniami o zgodność, a pytania o status przesyłki są rozłożone po
wszystkich produktach. Generator jest deterministyczny, więc `npm run data` daje
za każdym razem ten sam zestaw.

---

Projekt demonstracyjny, dane fikcyjne. Filip Majchrzak
