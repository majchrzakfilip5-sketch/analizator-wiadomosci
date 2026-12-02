"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CategoryMark } from "@/components/CategoryMark";
import { useData } from "@/components/DataProvider";
import { formatDate } from "@/lib/analytics";
import { CATEGORIES, CHANNELS, STATUS_LABELS, categoryLabel, channelLabel } from "@/lib/categories";
import type { CategoryId, Channel } from "@/lib/sources/types";

const PAGE_SIZE = 40;

export default function MessagesPage() {
  const { messages, products, addedCount } = useData();

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryId | "all">("all");
  const [channel, setChannel] = useState<Channel | "all">("all");
  const [productId, setProductId] = useState<string | "all">("all");
  const [onlyAdded, setOnlyAdded] = useState(false);
  const [visible, setVisible] = useState(PAGE_SIZE);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return messages
      .filter((message) => {
        if (category !== "all" && message.category !== category) return false;
        if (channel !== "all" && message.channel !== channel) return false;
        if (productId !== "all" && message.product.id !== productId) return false;
        if (onlyAdded && message.origin !== "dodana") return false;
        if (needle && !message.text.toLowerCase().includes(needle)) return false;
        return true;
      })
      .sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
  }, [messages, query, category, channel, productId, onlyAdded]);

  const shown = filtered.slice(0, visible);

  function reset() {
    setQuery("");
    setCategory("all");
    setChannel("all");
    setProductId("all");
    setOnlyAdded(false);
    setVisible(PAGE_SIZE);
  }

  const filtersActive =
    query !== "" || category !== "all" || channel !== "all" || productId !== "all" || onlyAdded;

  return (
    <>
      <div className="page-head">
        <div className="page-head__text">
          <p className="page-head__note">
            Pełna baza wiadomości wczytanych przez adapter źródła danych, z przypisaną przyczyną.
            Wiadomości sprawdzone w panelu na żywo trafiają tutaj na czas bieżącej sesji.
          </p>
        </div>
      </div>

      <div className="filters">
        <label className="field field--grow">
          <span className="label">Szukaj w treści</span>
          <input
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setVisible(PAGE_SIZE);
            }}
            placeholder="np. rozmiar, kurier, zamek"
          />
        </label>

        <label className="field">
          <span className="label">Przyczyna</span>
          <select
            value={category}
            onChange={(event) => {
              setCategory(event.target.value as CategoryId | "all");
              setVisible(PAGE_SIZE);
            }}
          >
            <option value="all">Wszystkie przyczyny</option>
            {CATEGORIES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span className="label">Kanał</span>
          <select
            value={channel}
            onChange={(event) => {
              setChannel(event.target.value as Channel | "all");
              setVisible(PAGE_SIZE);
            }}
          >
            <option value="all">Wszystkie kanały</option>
            {CHANNELS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span className="label">Produkt</span>
          <select
            value={productId}
            onChange={(event) => {
              setProductId(event.target.value);
              setVisible(PAGE_SIZE);
            }}
          >
            <option value="all">Wszystkie produkty</option>
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="section__head">
        <p className="section__note num">
          {filtered.length} z {messages.length} wiadomości
          {addedCount > 0 ? `, w tym ${addedCount} dodanych ręcznie` : ""}
        </p>
        <div className="btn-row" style={{ marginTop: 0 }}>
          {addedCount > 0 && (
            <button
              type="button"
              className="btn btn--quiet"
              onClick={() => {
                setOnlyAdded((value) => !value);
                setVisible(PAGE_SIZE);
              }}
            >
              {onlyAdded ? "Pokaż wszystkie" : "Pokaż tylko dodane ręcznie"}
            </button>
          )}
          {filtersActive && (
            <button type="button" className="btn btn--quiet" onClick={reset}>
              Wyczyść filtry
            </button>
          )}
        </div>
      </div>

      {shown.length === 0 ? (
        <div className="empty">
          <p className="empty__title">Brak wiadomości dla tych filtrów</p>
          <p className="empty__text">Zmień kryteria albo wyczyść filtry.</p>
        </div>
      ) : (
        <div className="table-scroll">
          <table className="msg-table">
            <thead>
              <tr>
                <th scope="col">Data</th>
                <th scope="col">Produkt</th>
                <th scope="col">Kanał</th>
                <th scope="col">Przyczyna</th>
                <th scope="col">Treść</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((message) => (
                <tr key={message.id} className={message.origin === "dodana" ? "is-added" : undefined}>
                  <td className="num">{formatDate(message.date)}</td>
                  <td>
                    <Link href={`/produkt/${message.product.id}`} className="msg-table__product">
                      {message.product.name}
                    </Link>
                  </td>
                  <td>{channelLabel(message.channel)}</td>
                  <td>
                    <CategoryMark category={message.category} label={categoryLabel(message.category)} />
                  </td>
                  <td className="msg-table__text">{message.text}</td>
                  <td>
                    {message.origin === "dodana" ? (
                      <span className="accent">dodana ręcznie</span>
                    ) : (
                      STATUS_LABELS[message.status]
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {visible < filtered.length && (
        <div className="btn-row">
          <button type="button" className="btn" onClick={() => setVisible((value) => value + PAGE_SIZE)}>
            Pokaż kolejne {Math.min(PAGE_SIZE, filtered.length - visible)}
          </button>
        </div>
      )}
    </>
  );
}
