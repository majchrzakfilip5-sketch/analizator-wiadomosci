"use client";

import { useId } from "react";

/**
 * Znacznik przy treściach pochodzących z modelu AI.
 * Gwiazdka ma tęczowy gradient złożony z kolorów palety kategorii,
 * dzięki czemu wyróżnia się, a nie wypada z reszty interfejsu.
 */
export function AiMark({ label }: { label?: string }) {
  const gradientId = useId();

  return (
    <span className="ai-mark">
      <svg viewBox="0 0 12 12" width="14" height="14" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0.5" x2="1" y2="0.5">
            <stop offset="6%" stopColor="#b87ec8" />
            <stop offset="29%" stopColor="#dd5574" />
            <stop offset="51%" stopColor="#e8734a" />
            <stop offset="73%" stopColor="#ecb24e" />
            <stop offset="94%" stopColor="#bcc74e" />
          </linearGradient>
        </defs>
        <path
          d="M6 0.6 L7.05 4.1 A1.6 1.6 0 0 0 7.9 4.95 L11.4 6 L7.9 7.05 A1.6 1.6 0 0 0 7.05 7.9 L6 11.4 L4.95 7.9 A1.6 1.6 0 0 0 4.1 7.05 L0.6 6 L4.1 4.95 A1.6 1.6 0 0 0 4.95 4.1 Z"
          fill={`url(#${gradientId})`}
        />
      </svg>
      {label ? <span>{label}</span> : <span className="ai-mark__text">AI</span>}
    </span>
  );
}
