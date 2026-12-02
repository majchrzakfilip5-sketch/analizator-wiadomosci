import { describe, expect, it } from "vitest";
import { checkRateLimit } from "@/lib/rate-limit";

describe("limit zapytań", () => {
  it("domyślnie przepuszcza 100 zapytań w 10 minut i blokuje 101.", () => {
    const start = 1_000_000;
    for (let i = 0; i < 100; i += 1) {
      expect(checkRateLimit("1.1.1.1", start + i).allowed).toBe(true);
    }
    const blocked = checkRateLimit("1.1.1.1", start + 200);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);

    expect(checkRateLimit("1.1.1.1", start + 10 * 60 * 1000 + 1).allowed).toBe(true);
  });
});
