"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo } from "react";
import { BarRows } from "@/components/charts/BarRows";
import { AiMark } from "@/components/AiMark";
import { CategoryMark } from "@/components/CategoryMark";
import { useData } from "@/components/DataProvider";
import { buildProductRows, formatDate, formatPercent, plural } from "@/lib/analytics";
import { DEPARTMENT_LABELS, categoryLabel, channelLabel } from "@/lib/categories";
import { CATEGORY_COLORS } from "@/lib/colors";

const SAMPLE_LIMIT = 4;

export default function ProductPage() {
  const params = useParams<{ id: string }>();
  const productId = decodeURIComponent(String(params?.id ?? ""));
  const { messages, insights } = useData();

  const row = useMemo(
    () => buildProductRows(messages, insights).find((item) => item.product.id === productId),
    [messages, insights, productId],
  );

  const samples = useMemo(() => {
    if (!row) return [];
    const mainCause = row.main?.category;
    const forProduct = messages
      .filter((message) => message.product.id === productId)
      .sort((a, b) => Date.parse(b.date) - Date.parse(a.date));

    const primary = forProduct.filter((message) => message.category === mainCause);
    const rest = forProduct.filter((message) => message.category !== mainCause);
    return [...primary.slice(0, SAMPLE_LIMIT - 1), ...rest].slice(0, SAMPLE_LIMIT);
  }, [messages, productId, row]);

  if (!row) {
    return (
      <>
        <Link href="/" className="back-link">
          Wróć do rankingu
        </Link>
        <h2>Nie znaleziono produktu</h2>
        <p className="page-head__note">
          Produkt o identyfikatorze {productId} nie występuje w danych.
        </p>
      </>
    );
  }

  return (
    <>
      <Link href="/" className="back-link">
        Wróć do rankingu
      </Link>

      <div className="page-head">
        <div className="page-head__text">
          <h2>{row.product.name}</h2>
          <p className="page-head__note">
            {DEPARTMENT_LABELS[row.product.department]} · {row.product.id} · {row.total}{" "}
            {plural(row.total, "wiadomość", "wiadomości", "wiadomości")} w analizowanym okresie
          </p>
        </div>
      </div>

      <div className="grid-side">
        <div className="stack">
          <div className="chart-card">
            <div className="chart-card__head">
              <div>
                <h3>Rozkład przyczyn</h3>
                <p className="chart-card__note">Udział w wiadomościach o tym produkcie</p>
              </div>
            </div>
            <BarRows
              rows={row.causes.map((cause) => ({
                key: cause.category,
                label: categoryLabel(cause.category),
                value: cause.count,
                share: cause.share,
                color: CATEGORY_COLORS[cause.category],
              }))}
            />
          </div>

          <div className="card">
            <div className="section__head">
              <h3>Przykładowe wiadomości</h3>
              <span className="section__note">
                {samples.length} z {row.total}
              </span>
            </div>
            <div className="msg-list">
              {samples.map((message) => (
                <article className="msg" key={message.id}>
                  <div className="msg__meta">
                    <span>{formatDate(message.date)}</span>
                    <span>{channelLabel(message.channel)}</span>
                    <CategoryMark category={message.category} />
                    {message.origin === "dodana" && <span className="accent">dodana ręcznie</span>}
                  </div>
                  <p className="msg__text">{message.text}</p>
                </article>
              ))}
            </div>
          </div>
        </div>

        <div className="stack">
          <div className="card">
            <span className="label">Główna przyczyna</span>
            <p className="result__category">
              {row.main ? <CategoryMark category={row.main.category} /> : "brak danych"}
            </p>
            <p className="result__text">
              {row.main
                ? `${row.main.count} z ${row.total} wiadomości, czyli ${formatPercent(row.main.share)}.`
                : "Brak wiadomości dla tego produktu."}
            </p>
          </div>

          {row.insight && (
            <div className="card">
              <span className="fix-label-row">
                <AiMark />
                Rekomendacja
              </span>
              <p className="rank-item__fix-head" style={{ marginTop: 8 }}>
                {row.insight.headline}
              </p>
              <p className="result__text">{row.insight.recommendation}</p>
              <div className="result__block">
                <span className="label">Szacunek</span>
                <p className="result__text">
                  Do uniknięcia około {row.avoidable} z{" "}
                  {row.byCategory[row.insight.mainCause]} wiadomości o przyczynie{" "}
                  {categoryLabel(row.insight.mainCause).toLowerCase()}, w analizowanym okresie.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
