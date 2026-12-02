/**
 * Rejestr źródeł danych.
 *
 * W demo zarejestrowany jest jeden adapter. Dodanie prawdziwego źródła
 * polega na napisaniu klasy implementującej MessageSource i dopisaniu jej tutaj.
 */

import { demoSource } from "@/lib/sources/demo-source";
import type { MessageSource } from "@/lib/sources/types";

const sources: MessageSource[] = [demoSource];

export function listSources(): MessageSource[] {
  return sources;
}

export function getSource(id: string): MessageSource | undefined {
  return sources.find((source) => source.id === id);
}

export const defaultSource = demoSource;
