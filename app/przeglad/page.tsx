"use client";

import { useMemo, useState } from "react";
import { BarRows } from "@/components/charts/BarRows";
import { StackedColumns } from "@/components/charts/StackedColumns";
import { DataNote } from "@/components/HowItWorks";
import { useData } from "@/components/DataProvider";
import {
  DEFAULT_FILTERS,
  applyFilters,
  buildProductRows,
  buildTimeSeries,
  formatPercent,
  plural,
  rankCauses,
  summarize,
  type Filters,
  type Period,
} from "@/lib/analytics";
import { CHANNELS, categoryLabel } from "@/lib/categories";
import { CATEGORY_COLORS, NEUTRAL_MARK } from "@/lib/colors";
import type { Channel } from "@/lib/sources/types";

const PERIODS: { id: Period; label: string }[] = [
  { id: "30", label: "Ostatnie 30 dni" },
  { id: "90", label: "Ostatnie 90 dni" },
  { id: "all", label: "Cały okres" },
];

export default function OverviewPage() {
  const { messages, referenceNow, insights } = useData();
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);

  const filtered = useMemo(
    () => applyFilters(messages, filters, referenceNow),
    [messages, filters, referenceNow],
  );
  const summary = useMemo(() => summarize(filtered), [filtered]);
  const avoidable = useMemo(
    () => buildProductRows(filtered, insights).reduce((sum, row) => sum + row.avoidable, 0),
    [filtered, insights],
  );
  const buckets = useMemo(() => buildTimeSeries(filtered, referenceNow), [filtered, referenceNow]);
  const causes = useMemo(
    () => rankCauses(summary.byCategory, summary.total),
    [summary.byCategory, summary.total],
  );

  const channelRows = useMemo(() => {
    const counts = new Map<Channel, number>();
    for (const message of filtered) {
      counts.set(message.channel, (counts.get(message.channel) ?? 0) + 1);
    }
    return CHANNELS.filter((channel) => (counts.get(channel.id) ?? 0) > 0).map((channel) => ({
      key: channel.id,
      label: channel.label,
      value: counts.get(channel.id) ?? 0,
      share: filtered.length > 0 ? (counts.get(channel.id) ?? 0) / filtered.length : 0,
      color: NEUTRAL_MARK,
    }));
  }, [filtered]);

  return (
    <>
      <div className="page-head">
        <div className="page-head__text">
          <p className="page-head__note">
            Skala zjawiska i rozkład przyczyn w czasie. Filtry obejmują wszystkie liczby na tej
            stronie.
          </p>
        </div>
      </div>

      <div className="filters">
        <label className="field">
          <span className="label">Kanał</span>
          <select
            value={filters.channel}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                channel: event.target.value as Filters["channel"],
              }))
            }
          >
            <option value="all">Wszystkie kanały</option>
            {CHANNELS.map((channel) => (
              <option key={channel.id} value={channel.id}>
                {channel.label}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span className="label">Okres</span>
          <select
            value={filters.period}
            onChange={(event) =>
              setFilters((current) => ({ ...current, period: event.target.value as Period }))
            }
          >
            {PERIODS.map((period) => (
              <option key={period.id} value={period.id}>
                {period.label}
              </option>
            ))}
          </select>
        </label>

        <div className="filters__spacer" />
        <p className="filters__count">
          {filtered.length} z {messages.length}{" "}
          {plural(messages.length, "wiadomości", "wiadomości", "wiadomości")}
        </p>
      </div>

      <div className="tiles">
        <div className="tile">
          <span className="label">Wiadomości</span>
          <span className="tile__value">{summary.total}</span>
          <span className="tile__note">
            {summary.productsWithMessages}{" "}
            {plural(summary.productsWithMessages, "produkt", "produkty", "produktów")} z ruchem
          </span>
        </div>

        <div className="tile">
          <span className="label">Udział reklamacji</span>
          <span className="tile__value">{formatPercent(summary.complaintShare)}</span>
          <span className="tile__note">
            {summary.complaints} wiadomości: jakość i uszkodzenia w transporcie
          </span>
        </div>

        <div className="tile">
          <span className="label">Najczęstsza przyczyna</span>
          <span className="tile__value tile__value--text">
            {summary.topCause ? categoryLabel(summary.topCause.category) : "brak danych"}
          </span>
          <span className="tile__note">
            {summary.topCause
              ? `${summary.topCause.count} wiadomości, ${formatPercent(summary.topCause.share)} wszystkich`
              : "zmień filtry, żeby zobaczyć dane"}
          </span>
        </div>

        <div className="tile">
          <span className="label">Do uniknięcia</span>
          <span className="tile__value tile__value--accent">{avoidable}</span>
          <span className="tile__note">
            szacunek po wdrożeniu rekomendacji dla produktów
          </span>
        </div>
      </div>

      <section className="section">
        <div className="chart-card">
          <div className="chart-card__head">
            <div>
              <h3>Przyczyny w czasie</h3>
              <p className="chart-card__note">Liczba wiadomości w tygodniach, według przyczyny</p>
            </div>
          </div>
          <StackedColumns buckets={buckets} />
        </div>
      </section>

      <section className="section">
        <div className="grid-2">
          <div className="chart-card">
            <div className="chart-card__head">
              <div>
                <h3>Przyczyny w wybranym zakresie</h3>
                <p className="chart-card__note">Udział w całości wiadomości</p>
              </div>
            </div>
            <BarRows
              rows={causes.map((cause) => ({
                key: cause.category,
                label: categoryLabel(cause.category),
                value: cause.count,
                share: cause.share,
                color: CATEGORY_COLORS[cause.category],
              }))}
            />
          </div>

          <div className="chart-card">
            <div className="chart-card__head">
              <div>
                <h3>Kanały</h3>
                <p className="chart-card__note">Skąd przychodzą wiadomości</p>
              </div>
            </div>
            <BarRows rows={channelRows} />
          </div>
        </div>
      </section>

      <DataNote />
    </>
  );
}
