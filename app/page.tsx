"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { BarRows } from "@/components/charts/BarRows";
import { AiMark } from "@/components/AiMark";
import { CategoryMark } from "@/components/CategoryMark";
import { useData } from "@/components/DataProvider";
import { HowItWorks, DataNote } from "@/components/HowItWorks";
import { SegmentedBar } from "@/components/SegmentedBar";
import { buildProductRows, formatDate, formatPercent } from "@/lib/analytics";
import { CATEGORIES, DEPARTMENT_LABELS, categoryLabel, channelLabel } from "@/lib/categories";
import { CATEGORY_COLORS } from "@/lib/colors";

export default function ProductsToFixPage() {
  const { messages, insights, addedCount } = useData();
  const rows = useMemo(() => buildProductRows(messages, insights), [messages, insights]);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const detailRef = useRef<HTMLDivElement | null>(null);
  const shouldScroll = useRef(false);

  const selected = rows.find((row) => row.product.id === selectedId) ?? rows[0] ?? null;

  useEffect(() => {
    if (!shouldScroll.current) return;
    shouldScroll.current = false;
    if (window.matchMedia("(max-width: 1040px)").matches) {
      detailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [selectedId]);

  const avoidableTotal = rows.reduce((sum, row) => sum + row.avoidable, 0);
  const topThree = rows.slice(0, 3);
  const topThreeShare =
    messages.length > 0
      ? topThree.reduce((sum, row) => sum + row.total, 0) / messages.length
      : 0;

  const samples = useMemo(() => {
    if (!selected) return [];
    const mainCause = selected.main?.category;
    return messages
      .filter((message) => message.product.id === selected.product.id)
      .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
      .sort((a, b) => Number(b.category === mainCause) - Number(a.category === mainCause))
      .slice(0, 2);
  }, [messages, selected]);

  function select(id: string) {
    shouldScroll.current = true;
    setSelectedId(id);
  }

  return (
    <>
      <section className="hero">
        <div>
          <p className="hero__eyebrow">Ostatnie trzy miesiące, {messages.length} wiadomości</p>
          <h2 className="hero__headline">
            <b>{avoidableTotal}</b> z nich nie musiałoby powstać.
          </h2>
          <p className="hero__sub">
            Pokazuje, które produkty generują najwięcej pytań i reklamacji, z jakiego powodu i co w
            nich poprawić, żeby takich wiadomości było mniej.
          </p>
          <p className="hero__sub hero__sub--tight">
            Trzy produkty odpowiadają za {formatPercent(topThreeShare)} całego ruchu. Przy każdym
            z nich jedna przyczyna wyraźnie dominuje, więc poprawka jest konkretna.
          </p>
        </div>
        <div className="hero__stats">
          <div className="hero__stat">
            <span className="hero__stat-value">{rows.length}</span>
            <span className="hero__stat-label">produktów</span>
          </div>
          <div className="hero__stat">
            <span className="hero__stat-value">{topThree[0]?.total ?? 0}</span>
            <span className="hero__stat-label">najwięcej na jednym</span>
          </div>
          <div className="hero__stat">
            <span className="hero__stat-value">{formatPercent(avoidableTotal / Math.max(1, messages.length))}</span>
            <span className="hero__stat-label">do uniknięcia</span>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section__head">
          <h2>Ranking produktów</h2>
          <div className="legend legend--compact">
            {CATEGORIES.map((category) => (
              <span className="legend__item" key={category.id}>
                <span
                  className="legend__swatch"
                  style={{ background: CATEGORY_COLORS[category.id] }}
                />
                {category.short}
              </span>
            ))}
          </div>
        </div>

        <div className="split">
          <div>
            <div className="rows-head">
              <span />
              <span>Produkt</span>
              <span>Przyczyny</span>
              <span title="Liczba wiadomości o produkcie">Wiad.</span>
              <span title="Szacunek wiadomości do uniknięcia po wdrożeniu rekomendacji">Do unik.</span>
            </div>
            <ol className="rows">
              {rows.map((row, index) => (
                <li key={row.product.id}>
                  <button
                    type="button"
                    className={`row${selected?.product.id === row.product.id ? " row--active" : ""}`}
                    onClick={() => select(row.product.id)}
                    aria-pressed={selected?.product.id === row.product.id}
                  >
                    <span className="row__rank">{String(index + 1).padStart(2, "0")}</span>
                    <span>
                      <span className="row__name">{row.product.name}</span>
                      <span className="row__cause">
                        {row.main
                          ? `${categoryLabel(row.main.category)} ${formatPercent(row.main.share)}`
                          : "brak danych"}
                      </span>
                    </span>
                    <span className="row__bar">
                      <SegmentedBar byCategory={row.byCategory} total={row.total} />
                    </span>
                    <span className="row__count">{row.total}</span>
                    <span className="row__avoid">{row.avoidable || "0"}</span>
                  </button>
                </li>
              ))}
            </ol>
            {addedCount > 0 && (
              <p className="section__note" style={{ marginTop: 14 }}>
                Do bazy dopisano {addedCount} {addedCount === 1 ? "wiadomość" : "wiadomości"}{" "}
                z panelu na żywo.{" "}
                <Link href="/wiadomosci" className="accent">
                  Zobacz bazę
                </Link>
              </p>
            )}
          </div>

          {selected && (
            <aside className="detail" ref={detailRef}>
              <p className="detail__name">{selected.product.name}</p>
              <p className="detail__meta">
                {DEPARTMENT_LABELS[selected.product.department]} · {selected.product.id}
              </p>

              <div className="detail__figures">
                <div>
                  <span className="detail__figure-value">{selected.total}</span>
                  <span className="detail__figure-label">wiadomości</span>
                </div>
                <div>
                  <span className="detail__figure-value detail__figure-value--accent">
                    {selected.avoidable}
                  </span>
                  <span className="detail__figure-label">do uniknięcia</span>
                </div>
                <div>
                  <span className="detail__figure-value">
                    {selected.main ? formatPercent(selected.main.share) : "0%"}
                  </span>
                  <span className="detail__figure-label">główna przyczyna</span>
                </div>
              </div>

              <div className="detail__block">
                <span className="label">Rozkład przyczyn</span>
                <BarRows
                  rows={selected.causes.map((cause) => ({
                    key: cause.category,
                    label: categoryLabel(cause.category),
                    value: cause.count,
                    share: cause.share,
                    color: CATEGORY_COLORS[cause.category],
                  }))}
                />
              </div>

              {selected.insight && (
                <div className="detail__fix">
                  <span className="fix-label-row">
                    <AiMark />
                    Rekomendacja, przyczyna:{" "}
                    {categoryLabel(selected.insight.mainCause).toLowerCase()}
                  </span>
                  <p className="detail__fix-head">{selected.insight.headline}</p>
                  <p className="detail__fix-body">{selected.insight.recommendation}</p>
                  <p className="detail__fix-body">
                    Szacunek: mniej o {selected.avoidable} z{" "}
                    {selected.byCategory[selected.insight.mainCause]} wiadomości tej przyczyny.
                  </p>
                </div>
              )}

              {samples.length > 0 && (
                <div className="detail__block">
                  <span className="label">Przykładowe wiadomości</span>
                  <div className="msg-list" style={{ marginTop: 10 }}>
                    {samples.map((message) => (
                      <article className="msg" key={message.id}>
                        <div className="msg__meta">
                          <span>{formatDate(message.date)}</span>
                          <span>{channelLabel(message.channel)}</span>
                          <CategoryMark category={message.category} />
                        </div>
                        <p className="msg__text">{message.text}</p>
                      </article>
                    ))}
                  </div>
                </div>
              )}

              <Link href={`/produkt/${selected.product.id}`} className="detail__link">
                Otwórz pełny widok produktu
              </Link>
            </aside>
          )}
        </div>
      </section>

      <section className="section">
        <HowItWorks />
        <DataNote />
      </section>
    </>
  );
}
