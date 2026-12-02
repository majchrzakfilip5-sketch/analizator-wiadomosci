import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CodeViewer, type CodeFile } from "@/components/CodeViewer";
import { GithubIcon } from "@/components/GithubIcon";
import { GITHUB_URL } from "@/lib/site";

export const metadata = {
  title: "Kod",
};

// Pliki są czytane tylko podczas budowania, strona jest w pełni statyczna.
export const dynamic = "force-static";

const SOURCES: { path: string; label: string; note: string }[] = [
  {
    path: "lib/sources/types.ts",
    label: "Interfejs źródła",
    note: "Wspólny kontrakt dla wszystkich źródeł danych i znormalizowany format wiadomości. Reszta aplikacji zna tylko te typy.",
  },
  {
    path: "lib/sources/demo-source.ts",
    label: "Adapter demo",
    note: "Jedyny adapter w tym demo. Czyta plik w formacie odpowiedzi API marketplace'u i mapuje go na format znormalizowany. Prawdziwy adapter podmienia tylko to mapowanie.",
  },
  {
    path: "lib/sources/index.ts",
    label: "Rejestr źródeł",
    note: "Miejsce, w którym dopisuje się nowe źródła. Dodanie marketplace'u albo skrzynki e-mail to nowa klasa i jedna linijka tutaj.",
  },
  {
    path: "lib/analytics.ts",
    label: "Agregacje",
    note: "Wszystkie liczby w aplikacji: ranking produktów, rozkład przyczyn, szeregi czasowe, filtry. Czysta funkcja na liście wiadomości, bez stanu.",
  },
  {
    path: "app/api/klasyfikacja/route.ts",
    label: "Funkcja serverless",
    note: "Jedyna ścieżka do modelu AI. Waliduje dane wejściowe, pilnuje limitu zapytań na adres IP i zamienia błędy na czytelne komunikaty. Klucz API nigdy nie opuszcza serwera.",
  },
];

function load(path: string): CodeFile {
  const meta = SOURCES.find((item) => item.path === path)!;
  const code = readFileSync(join(/* turbopackIgnore: true */ process.cwd(), path), "utf8").trimEnd();
  return { ...meta, code, lines: code.split("\n").length };
}

export default function CodePage() {
  const files = SOURCES.map((item) => load(item.path));

  return (
    <>
      <div className="page-head page-head--cta">
        <div className="page-head__text">
          <p className="page-head__note">
            Najważniejsze fragmenty kodu, wczytywane z repozytorium podczas budowania strony, więc
            zawsze zgodne z tym, co faktycznie działa. Całość jest na GitHubie.
          </p>
        </div>
        <a className="btn btn--primary" href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
          <GithubIcon size={16} />
          Otwórz repozytorium
        </a>
      </div>

      <section className="section section--tight">
        <div className="section__head">
          <h2>Architektura</h2>
          <span className="section__note">warstwa źródeł danych</span>
        </div>
        <pre className="diagram">{`     źródła                   adaptery                     aplikacja

 plik JSON (demo)  ──►   DemoSource         ─┐
 API marketplace'u  ·    MarketplaceSource  ─┤                 ┌─►  Produkty do poprawy
 skrzynka e-mail    ·    EmailSource        ─┼─►  MessageSource├─►  Przegląd
 baza sklepu        ·    ShopSource         ─┘    jeden format ├─►  Wiadomości
                                                               └─►  Dodaj wiadomość
 ·  nie wchodzi w skład demo`}</pre>
        <p className="note">
          Wszystkie widoki liczą się z jednej listy znormalizowanych wiadomości. Zmiana źródła nie
          dotyka ani agregacji, ani interfejsu.
        </p>
      </section>

      <section className="section">
        <div className="section__head">
          <h2>Pliki</h2>
          <span className="section__note">{files.length} z repozytorium</span>
        </div>
        <CodeViewer files={files} />
      </section>

      <section className="section">
        <div className="section__head">
          <h2>Stos</h2>
        </div>
        <div className="stack-list">
          <div className="stack-item">
            <span className="stack-item__name">Next.js, React, TypeScript</span>
            <span className="stack-item__note">App Router, tryb ścisły. Typy, testy i build sprawdzane w CI przy każdym pushu</span>
          </div>
          <div className="stack-item">
            <span className="stack-item__name">Wykresy pisane ręcznie w SVG</span>
            <span className="stack-item__note">
              Bez bibliotek. Paleta sprawdzona pod kątem kontrastu i daltonizmu
            </span>
          </div>
          <div className="stack-item">
            <span className="stack-item__name">Model AI przez funkcję serverless</span>
            <span className="stack-item__note">
              Cały kod wywołań w jednym module, <code>lib/ai/classify.ts</code>, żeby dało się
              zmienić dostawcę w jednym miejscu
            </span>
          </div>
          <div className="stack-item">
            <span className="stack-item__name">Dane demo z generatora</span>
            <span className="stack-item__note">
              <code>scripts/generate-demo-data.mjs</code>, deterministyczny, 206 wiadomości
            </span>
          </div>
        </div>
      </section>
    </>
  );
}
