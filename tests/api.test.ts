import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

function request(body: unknown, ip = "10.0.0.1") {
  return new Request("http://localhost/api/klasyfikacja", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": ip },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

const valid = { text: "Kurtka jest za krótka w rękawach.", productId: "KRT-NORD-01", channel: "sklep" };

describe("POST /api/klasyfikacja", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("bez klucza API zwraca czytelny komunikat 503", async () => {
    vi.stubEnv("DEEPSEEK_API_KEY", "");
    const { POST } = await import("@/app/api/klasyfikacja/route");
    const response = await POST(request(valid));
    expect(response.status).toBe(503);
    expect((await response.json()).error).toMatch(/klucza API/);
  });

  it.each([
    [{ ...valid, text: "" }, /co najmniej/],
    [{ ...valid, text: "          " }, /co najmniej/],
    [{ ...valid, text: "a".repeat(601) }, /najwyżej 600/],
    [{ ...valid, productId: "NIE-MA" }, /Nieznany produkt/],
    [{ ...valid, channel: "fax" }, /Nieznany kanał/],
    ["to nie jest json", /Nieprawidłowe dane/],
  ])("odrzuca błędne dane: %#", async (body, message) => {
    vi.stubEnv("DEEPSEEK_API_KEY", "test");
    const { POST } = await import("@/app/api/klasyfikacja/route");
    const response = await POST(request(body));
    expect(response.status).toBe(400);
    expect((await response.json()).error).toMatch(message);
  });

  it("niedostępny model AI daje komunikat 502 zamiast błędu", async () => {
    vi.stubEnv("DEEPSEEK_API_KEY", "test");
    vi.stubEnv("AI_BASE_URL", "http://127.0.0.1:9");
    vi.stubEnv("AI_TIMEOUT_MS", "2000");
    const { POST } = await import("@/app/api/klasyfikacja/route");
    const response = await POST(request(valid, "10.0.0.2"));
    expect(response.status).toBe(502);
    expect((await response.json()).error).toMatch(/nie odpowiedział/);
  });

  it("po przekroczeniu limitu zwraca 429 z czasem oczekiwania", async () => {
    vi.stubEnv("DEEPSEEK_API_KEY", "test");
    vi.stubEnv("RATE_LIMIT_MAX", "3");
    const { POST } = await import("@/app/api/klasyfikacja/route");
    const bad = { ...valid, text: "" };
    for (let i = 0; i < 3; i += 1) {
      expect((await POST(request(bad, "10.0.0.3"))).status).toBe(400);
    }
    const response = await POST(request(bad, "10.0.0.3"));
    expect(response.status).toBe(429);
    const payload = await response.json();
    expect(payload.error).toMatch(/limit 3 sprawdzeń/);
    expect(payload.retryAfterSeconds).toBeGreaterThan(0);

    expect((await POST(request(bad, "10.0.0.4"))).status).toBe(400);
  });
});
