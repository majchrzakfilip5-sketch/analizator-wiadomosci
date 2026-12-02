"use client";

import { useState } from "react";
import { CATEGORIES, categoryLabel, categoryShort } from "@/lib/categories";
import { AXIS_TEXT, CATEGORY_COLORS, GRID, SURFACE } from "@/lib/colors";
import { formatNumber } from "@/lib/analytics";
import type { TimeBucket } from "@/lib/analytics";
import { niceScale, roundedTop, useElementWidth } from "./useElementWidth";

const HEIGHT = 272;
const HEIGHT_SMALL = 224;
const PAD = { top: 12, right: 6, bottom: 28, left: 32 };
const SEGMENT_GAP = 2;
const MAX_BAR = 22;

export function StackedColumns({ buckets }: { buckets: TimeBucket[] }) {
  const [holderRef, width] = useElementWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const [showTable, setShowTable] = useState(false);

  if (buckets.length === 0) {
    return <p className="dim">Brak wiadomości w wybranym zakresie.</p>;
  }

  const compact = width > 0 && width < 520;
  const height = compact ? HEIGHT_SMALL : HEIGHT;
  const plotWidth = Math.max(0, width - PAD.left - PAD.right);
  const plotHeight = height - PAD.top - PAD.bottom;
  const band = buckets.length > 0 ? plotWidth / buckets.length : 0;
  const barWidth = Math.max(4, Math.min(MAX_BAR, band - (compact ? 4 : 10)));

  const maxTotal = Math.max(...buckets.map((bucket) => bucket.total), 1);
  const scale = niceScale(maxTotal);
  const unit = plotHeight / scale.max;
  const ticks = scale.ticks;

  const labelEvery = Math.max(1, Math.ceil(buckets.length / Math.max(2, Math.floor(plotWidth / (compact ? 54 : 64)))));
  const active = hover !== null ? buckets[hover] : null;

  return (
    <div>
      <div className="chart-holder" ref={holderRef}>
        {width > 0 && (
          <svg
            className="chart-svg"
            width={width}
            height={height}
            viewBox={`0 0 ${width} ${height}`}
            role="img"
            aria-label="Liczba wiadomości w tygodniach, podzielona na przyczyny"
          >
            {ticks.map((tick) => {
              const y = PAD.top + plotHeight - tick * unit;
              return (
                <g key={tick}>
                  <line x1={PAD.left} x2={width - PAD.right} y1={y} y2={y} stroke={GRID} strokeWidth={1} />
                  <text x={PAD.left - 8} y={y + 4} textAnchor="end" fontSize={11} fill={AXIS_TEXT}>
                    {tick}
                  </text>
                </g>
              );
            })}

            {buckets.map((bucket, index) => {
              const x = PAD.left + index * band + (band - barWidth) / 2;
              let cursor = PAD.top + plotHeight;
              const dim = hover !== null && hover !== index;
              const segments = CATEGORIES.map((category) => {
                const value = bucket.byCategory[category.id];
                if (value === 0) return null;
                const full = value * unit;
                const isTop = isTopSegment(bucket, category.id);
                const visible = Math.max(1.5, full - SEGMENT_GAP);
                const y = cursor - full;
                cursor -= full;
                return (
                  <path
                    key={category.id}
                    d={roundedTop(x, y + (full - visible), barWidth, visible, isTop ? 4 : 0)}
                    fill={CATEGORY_COLORS[category.id]}
                    opacity={dim ? 0.4 : 1}
                  />
                );
              });
              return <g key={bucket.start}>{segments}</g>;
            })}

            <line
              x1={PAD.left}
              x2={width - PAD.right}
              y1={PAD.top + plotHeight}
              y2={PAD.top + plotHeight}
              stroke="#3b362e"
              strokeWidth={1}
            />

            {buckets.map((bucket, index) =>
              index % labelEvery === 0 ? (
                <text
                  key={bucket.start}
                  x={PAD.left + index * band + band / 2}
                  y={height - 9}
                  textAnchor="middle"
                  fontSize={11}
                  fill={AXIS_TEXT}
                >
                  {bucket.label}
                </text>
              ) : null,
            )}

            {buckets.map((bucket, index) => (
              <rect
                key={`hit-${bucket.start}`}
                x={PAD.left + index * band}
                y={PAD.top}
                width={band}
                height={plotHeight}
                fill="transparent"
                onMouseEnter={() => setHover(index)}
                onMouseLeave={() => setHover(null)}
              />
            ))}
          </svg>
        )}

        {active && width > 0 && (
          <div
            className="tooltip"
            style={{
              left: `${clamp(PAD.left + (hover as number) * band + band / 2, 100, Math.max(100, width - 100))}px`,
              top: `${PAD.top + 6}px`,
              transform: "translate(-50%, 0)",
            }}
          >
            <div className="tooltip__title">Tydzień od {active.label}</div>
            {CATEGORIES.filter((category) => active.byCategory[category.id] > 0).map((category) => (
              <div className="tooltip__row" key={category.id}>
                <span className="legend__swatch" style={{ background: CATEGORY_COLORS[category.id] }} />
                <span className="tooltip__row-name">{categoryShort(category.id)}</span>
                <span className="tooltip__row-value">{active.byCategory[category.id]}</span>
              </div>
            ))}
            <div className="tooltip__total">
              <span>Razem</span>
              <span>{active.total}</span>
            </div>
          </div>
        )}
      </div>

      <div className="legend">
        {CATEGORIES.map((category) => (
          <span className="legend__item" key={category.id}>
            <span className="legend__swatch" style={{ background: CATEGORY_COLORS[category.id] }} />
            {categoryLabel(category.id)}
          </span>
        ))}
      </div>

      <div className="btn-row">
        <button type="button" className="btn btn--quiet" onClick={() => setShowTable((value) => !value)}>
          {showTable ? "Ukryj tabelę danych" : "Pokaż dane w tabeli"}
        </button>
      </div>

      {showTable && (
        <div className="table-scroll">
          <table className="data-table">
            <caption className="label" style={{ textAlign: "left", paddingBottom: 8 }}>
              Wiadomości w tygodniach
            </caption>
            <thead>
              <tr>
                <th scope="col">Tydzień od</th>
                {CATEGORIES.map((category) => (
                  <th scope="col" key={category.id}>
                    {categoryShort(category.id)}
                  </th>
                ))}
                <th scope="col">Razem</th>
              </tr>
            </thead>
            <tbody>
              {buckets.map((bucket) => (
                <tr key={bucket.start}>
                  <th scope="row">{bucket.label}</th>
                  {CATEGORIES.map((category) => (
                    <td key={category.id}>{bucket.byCategory[category.id] || "0"}</td>
                  ))}
                  <td>{formatNumber(bucket.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function isTopSegment(bucket: TimeBucket, category: string): boolean {
  const order = CATEGORIES.map((item) => item.id);
  const index = order.indexOf(category as (typeof order)[number]);
  for (let i = index + 1; i < order.length; i += 1) {
    if (bucket.byCategory[order[i]] > 0) return false;
  }
  return true;
}

export const CHART_SURFACE = SURFACE;
