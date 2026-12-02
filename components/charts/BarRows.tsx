"use client";

import { useState } from "react";
import { formatPercent } from "@/lib/analytics";

export interface BarRow {
  key: string;
  label: string;
  value: number;
  share: number;
  color: string;
  href?: string;
}

export function BarRows({
  rows,
  unitLabel = "wiadomości",
  showShare = true,
}: {
  rows: BarRow[];
  unitLabel?: string;
  showShare?: boolean;
}) {
  const [hover, setHover] = useState<string | null>(null);
  const max = Math.max(...rows.map((row) => row.value), 1);

  if (rows.length === 0) {
    return <p className="dim">Brak danych w wybranym zakresie.</p>;
  }

  return (
    <div className="bars">
      {rows.map((row) => (
        <div
          className={`bar-row${hover === row.key ? " bar-row--hover" : ""}`}
          key={row.key}
          onMouseEnter={() => setHover(row.key)}
          onMouseLeave={() => setHover(null)}
        >
          <span className="bar-row__label" title={row.label}>
            <span className="cat-mark__dot" style={{ background: row.color }} />
            {row.label}
          </span>
          <span className="bar-row__track">
            <span
              className="bar-row__fill"
              style={{ width: `${Math.max(1.5, (row.value / max) * 100)}%`, background: row.color }}
            />
            {hover === row.key && (
              <span className="bar-row__tip">
                {row.value} {unitLabel}
                {showShare ? ` (${formatPercent(row.share)})` : ""}
              </span>
            )}
          </span>
          <span className="bar-row__value num">
            {row.value}
            {showShare && <span className="bar-row__share">{formatPercent(row.share)}</span>}
          </span>
        </div>
      ))}
    </div>
  );
}
