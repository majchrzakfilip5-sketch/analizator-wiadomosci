"use client";

import { useEffect, useRef, useState } from "react";

export function useElementWidth<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    setWidth(element.clientWidth);

    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) setWidth(entry.contentRect.width);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return [ref, width] as const;
}

export interface Scale {
  max: number;
  ticks: number[];
}

/** Oś o okrągłych wartościach, z możliwie małym zapasem nad maksimum. */
export function niceScale(value: number): Scale {
  const target = Math.max(1, value);
  const steps = [1, 2, 2.5, 5, 10];
  let best: Scale | null = null;

  for (const count of [4, 5]) {
    const rough = target / count;
    const magnitude = 10 ** Math.floor(Math.log10(rough));
    for (const base of steps) {
      const step = base * magnitude;
      if (step * count < target) continue;
      const max = step * count;
      if (!best || max < best.max) {
        best = { max, ticks: Array.from({ length: count + 1 }, (_, i) => i * step) };
      }
      break;
    }
  }

  return best ?? { max: 4, ticks: [0, 1, 2, 3, 4] };
}

/** Prostokąt z zaokrąglonym górnym końcem i prostą podstawą. */
export function roundedTop(x: number, y: number, w: number, h: number, r: number): string {
  const radius = Math.max(0, Math.min(r, w / 2, h));
  return [
    `M ${x} ${y + h}`,
    `L ${x} ${y + radius}`,
    `Q ${x} ${y} ${x + radius} ${y}`,
    `L ${x + w - radius} ${y}`,
    `Q ${x + w} ${y} ${x + w} ${y + radius}`,
    `L ${x + w} ${y + h}`,
    "Z",
  ].join(" ");
}

/** Prostokąt z zaokrąglonym prawym końcem i prostą lewą krawędzią. */
export function roundedRight(x: number, y: number, w: number, h: number, r: number): string {
  const radius = Math.max(0, Math.min(r, w, h / 2));
  return [
    `M ${x} ${y}`,
    `L ${x + w - radius} ${y}`,
    `Q ${x + w} ${y} ${x + w} ${y + radius}`,
    `L ${x + w} ${y + h - radius}`,
    `Q ${x + w} ${y + h} ${x + w - radius} ${y + h}`,
    `L ${x} ${y + h}`,
    "Z",
  ].join(" ");
}
