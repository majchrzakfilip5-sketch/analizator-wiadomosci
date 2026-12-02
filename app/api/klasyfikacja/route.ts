import { NextResponse } from "next/server";
import { z } from "zod";
import {
  AiNotConfiguredError,
  AiUnavailableError,
  MAX_TEXT_LENGTH,
  MIN_TEXT_LENGTH,
  classifyMessage,
  isAiConfigured,
} from "@/lib/ai/classify";
import { CHANNELS, channelLabel } from "@/lib/categories";
import { checkRateLimit, clientKey } from "@/lib/rate-limit";
import { demoSource } from "@/lib/sources/demo-source";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// Dwie próby po 12 s mieszczą się w limicie czasu funkcji.
export const maxDuration = 30;

const products = demoSource.readProducts();
const productIds = products.map((product) => product.id);

const bodySchema = z.object({
  text: z
    .string()
    .trim()
    .min(MIN_TEXT_LENGTH, `Wiadomość musi mieć co najmniej ${MIN_TEXT_LENGTH} znaków.`)
    .max(MAX_TEXT_LENGTH, `Wiadomość może mieć najwyżej ${MAX_TEXT_LENGTH} znaków.`),
  productId: z
    .string("Nie wybrano produktu.")
    .refine((value) => productIds.includes(value), "Nieznany produkt."),
  channel: z.enum(["marketplace", "email", "sklep"], "Nieznany kanał."),
});

function problem(status: number, message: string, extra?: Record<string, unknown>) {
  return NextResponse.json({ error: message, ...extra }, { status });
}

export async function POST(request: Request) {
  if (!isAiConfigured()) {
    return problem(503, "Panel na żywo jest wyłączony, bo w środowisku nie ustawiono klucza API.");
  }

  const limit = checkRateLimit(clientKey(request.headers));
  if (!limit.allowed) {
    return problem(
      429,
      `Wykorzystano limit ${limit.limit} sprawdzeń. Spróbuj ponownie za ${Math.ceil(limit.retryAfterSeconds / 60)} min.`,
      { retryAfterSeconds: limit.retryAfterSeconds },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return problem(400, "Nieprawidłowe dane w zapytaniu.");
  }

  const parsed = bodySchema.safeParse(payload);
  if (!parsed.success) {
    return problem(400, parsed.error.issues[0]?.message ?? "Nieprawidłowe dane w zapytaniu.");
  }

  const product = products.find((item) => item.id === parsed.data.productId);
  if (!product) {
    return problem(400, "Nieznany produkt.");
  }

  try {
    const result = await classifyMessage({
      text: parsed.data.text,
      productName: product.name,
      channelLabel: channelLabel(parsed.data.channel),
    });

    return NextResponse.json({
      category: result.category,
      confidence: result.confidence,
      reason: result.reason,
      tip: result.tip,
      remaining: limit.remaining,
    });
  } catch (error) {
    if (error instanceof AiNotConfiguredError) {
      return problem(503, "Panel na żywo jest wyłączony, bo w środowisku nie ustawiono klucza API.");
    }
    if (error instanceof AiUnavailableError) {
      return problem(502, "Model AI nie odpowiedział. Spróbuj ponownie za chwilę.");
    }
    return problem(500, "Coś poszło nie tak przy sprawdzaniu wiadomości.");
  }
}

export async function GET() {
  return NextResponse.json({
    ready: isAiConfigured(),
    channels: CHANNELS,
    maxLength: MAX_TEXT_LENGTH,
  });
}
