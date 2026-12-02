"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { AiMark } from "@/components/AiMark";
import { CategoryMark } from "@/components/CategoryMark";
import { useData } from "@/components/DataProvider";
import { SHIFT_LEAD, buildProductRows, neededToShift } from "@/lib/analytics";
import { CHANNELS, categoryLabel, channelLabel } from "@/lib/categories";
import { EXAMPLES } from "@/lib/examples";
import { MAX_TEXT_LENGTH, MIN_TEXT_LENGTH } from "@/lib/ai/limits";
import type { CategoryId, Channel } from "@/lib/sources/types";
import type { ProductRow } from "@/lib/analytics";

interface Result {
  category: CategoryId;
  confidence: "wysoka" | "niska";
  reason: string;
  tip: string;
  productId: string;
  productName: string;
  mainBefore: CategoryId | null;
}

export default function LivePanelPage() {
  const { products, insights, addMessage, resetAdded, addedCount, messages } = useData();
  const [productId, setProductId] = useState(products[0]?.id ?? "");
  const [channel, setChannel] = useState<Channel>("marketplace");
  const [text, setText] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [remaining, setRemaining] = useState<number | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);
  // Blokada niezależna od renderu: kilka kliknięć w tej samej klatce wysyła jedno zapytanie.
  const inFlight = useRef(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const productById = useMemo(
    () => new Map(products.map((product) => [product.id, product])),
    [products],
  );

  const rows = useMemo(() => buildProductRows(messages, insights), [messages, insights]);
  const resultRow = result ? rows.find((row) => row.product.id === result.productId) : undefined;

  const trimmedLength = text.trim().length;
  const tooLong = trimmedLength > MAX_TEXT_LENGTH;
  const canSubmit = !pending && trimmedLength >= MIN_TEXT_LENGTH && !tooLong && Boolean(productId);

  function applyExample(exampleId: string) {
    const example = EXAMPLES.find((item) => item.id === exampleId);
    if (!example) return;
    setProductId(example.productId);
    setChannel(example.channel);
    setText(example.text);
    setError(null);
    setResult(null);
    if (window.matchMedia("(max-width: 900px)").matches) {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    textareaRef.current?.focus({ preventScroll: true });
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      formRef.current?.requestSubmit();
    }
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!canSubmit || inFlight.current) return;

    const product = productById.get(productId);
    if (!product) return;

    inFlight.current = true;
    setPending(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/klasyfikacja", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: text.trim(), productId, channel }),
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        setError(
          payload?.error ?? "Nie udało się sprawdzić wiadomości. Spróbuj ponownie za chwilę.",
        );
        return;
      }

      if (typeof payload.remaining === "number") setRemaining(payload.remaining);

      setResult({
        category: payload.category,
        confidence: payload.confidence === "niska" ? "niska" : "wysoka",
        reason: payload.reason,
        tip: payload.tip,
        productId: product.id,
        productName: product.name,
        mainBefore: rows.find((row) => row.product.id === product.id)?.main?.category ?? null,
      });

      addMessage({
        date: new Date().toISOString(),
        channel,
        product,
        text: text.trim(),
        status: "nowa",
        category: payload.category,
      });
    } catch {
      setError("Brak połączenia z serwerem. Sprawdź połączenie i spróbuj ponownie.");
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  function handleReset() {
    resetAdded();
    setResult(null);
    setError(null);
    setText("");
  }

  return (
    <>
      <div className="page-head">
        <div className="page-head__text">
          <p className="page-head__note">
            Wpisz wiadomość od klienta albo wybierz przykład. AI przypisze przyczynę i podpowie, co
            zmienić w produkcie lub ofercie.
          </p>
        </div>
      </div>

      <div className="grid-side">
        <div className="stack">
          <form className="card" onSubmit={handleSubmit} ref={formRef}>
            <div className="form-row">
              <label className="field">
                <span className="label">Produkt</span>
                <select value={productId} onChange={(event) => setProductId(event.target.value)}>
                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field">
                <span className="label">Kanał</span>
                <select
                  value={channel}
                  onChange={(event) => setChannel(event.target.value as Channel)}
                >
                  {CHANNELS.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="field field--grow">
              <span className="label">Treść wiadomości</span>
              <textarea
                ref={textareaRef}
                onKeyDown={handleKeyDown}
                value={text}
                onChange={(event) => setText(event.target.value)}
                placeholder="Na przykład: zamówiłem rozmiar L i rękawy są o 5 cm za krótkie, w tabeli nie ma tego wymiaru."
                maxLength={MAX_TEXT_LENGTH + 80}
                spellCheck
              />
            </label>

            <p className={`counter${tooLong ? " counter--over" : ""}`} style={{ marginTop: 8 }}>
              {trimmedLength} z {MAX_TEXT_LENGTH} znaków
              {trimmedLength > 0 && trimmedLength < MIN_TEXT_LENGTH
                ? `, minimum ${MIN_TEXT_LENGTH}`
                : ""}
              <span className="counter__hint">Ctrl + Enter wysyła</span>
            </p>

            <div className="btn-row">
              <button type="submit" className="btn btn--primary" disabled={!canSubmit}>
                {pending ? "Sprawdzam i dodaję" : "Sprawdź i dodaj do bazy"}
              </button>
              <button type="button" className="btn btn--quiet" onClick={handleReset}>
                Przywróć dane demo
              </button>
              {(addedCount > 0 || remaining !== null) && (
                <span className="counter">
                  {addedCount > 0 ? `dodane w tej sesji: ${addedCount}, baza liczy ${messages.length} wiadomości` : ""}
                  {addedCount > 0 && remaining !== null ? ". " : ""}
                  {remaining !== null ? `Pozostało sprawdzeń: ${remaining}` : ""}
                </span>
              )}
            </div>

            {error && <p className="alert">{error}</p>}
          </form>

          {!result && !pending && (
            <div className="empty">
              <p className="empty__title">Wynik pojawi się tutaj</p>
              <p className="empty__text">
                AI poda przyczynę, krótkie uzasadnienie i wskazówkę, co zmienić w produkcie lub
                ofercie. Wiadomość zostanie dopisana do bazy na czas tej sesji.
              </p>
            </div>
          )}

          {pending && (
            <div className="empty">
              <p className="empty__title">Sprawdzam wiadomość</p>
              <p className="empty__text">Zwykle trwa to kilka sekund.</p>
            </div>
          )}

          {result && (
            <div className="result">
              <span className="label">Przypisana przyczyna</span>
              <p className="result__category">
                <CategoryMark category={result.category} label={categoryLabel(result.category)} />
              </p>
              <p className="result__text">
                {result.productName} · {channelLabel(channel)}
              </p>

              {result.confidence === "niska" && (
                <p className="alert alert--soft">
                  Model nie miał pewności przy tej wiadomości. Jest za krótka albo wieloznaczna,
                  więc zamiast zgadywać przyczynę podpowiada, o co dopytać klienta.
                </p>
              )}

              <div className="result__block">
                <span className="label">Dlaczego</span>
                <p className="result__text">{result.reason}</p>
              </div>

              <div className="result__block">
                <span className="fix-label-row">
                  <AiMark />
                  {result.confidence === "niska" ? "O co dopytać" : "Co zmienić"}
                </span>
                <p className="result__text">{result.tip}</p>
              </div>

              {resultRow && <ImpactBlock result={result} row={resultRow} />}
            </div>
          )}
        </div>

        <div className="card card--flat">
          <div className="section__head">
            <h3>Gotowe przykłady</h3>
            <span className="section__note">{EXAMPLES.length}</span>
          </div>
          <div className="chip-list">
            {EXAMPLES.map((example) => (
              <button
                type="button"
                className="chip"
                key={example.id}
                onClick={() => applyExample(example.id)}
              >
                <span className="chip__meta">
                  {productById.get(example.productId)?.name ?? example.productId} ·{" "}
                  {channelLabel(example.channel)}
                </span>
                {example.text}
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

function ImpactBlock({ result, row }: { result: Result; row: ProductRow }) {
  const main = row.main;
  if (!main) return null;

  const category = result.category;
  const flipped = result.mainBefore !== null && result.mainBefore !== main.category;
  const mainLabel = categoryLabel(main.category).toLowerCase();
  let text: string;

  if (flipped) {
    text = `Ta wiadomość zmieniła wnioski. Przyczyna „${categoryLabel(category).toLowerCase()}” wyprzedziła dotychczasową główną o co najmniej ${SHIFT_LEAD} wiadomości, więc rekomendacja dla produktu jest teraz inna.`;
  } else if (category === main.category) {
    text = `Potwierdza główną przyczynę produktu: ${mainLabel}, teraz ${main.count} z ${row.total} wiadomości. Rekomendacja bez zmian.`;
  } else if (category === "inne") {
    text = `Przyczyna „inne” nie zmienia rekomendacji. Główna przyczyna produktu to nadal ${mainLabel}.`;
  } else {
    const needed = neededToShift(row, category);
    const after =
      needed === 1 ? "po jeszcze jednej wiadomości" : `po ${needed} kolejnych wiadomościach`;
    text = `Rekomendacja bez zmian. Główna przyczyna produktu to nadal ${mainLabel} (${main.count} z ${row.total}), a wnioski zmieniają się dopiero, gdy inna przyczyna wyprzedzi ją o ${SHIFT_LEAD} wiadomości. Dla przyczyny „${categoryLabel(category).toLowerCase()}” nastąpi to ${after}.`;
  }

  return (
    <div className="result__block">
      <span className="label">Wpływ na wnioski</span>
      <p className="result__text">{text}</p>
      <p className="result__text" style={{ marginTop: 10 }}>
        <Link href={`/produkt/${row.product.id}`} className="accent">
          Zobacz rekomendację dla produktu
        </Link>
      </p>
      <p className="counter" style={{ marginTop: 12 }}>
        Wiadomość trafiła do bazy na czas tej sesji. Odświeżenie strony przywraca sam zestaw demo.
      </p>
    </div>
  );
}
