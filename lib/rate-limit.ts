/**
 * Prosty limit zapytań na adres IP, trzymany w pamięci instancji.
 * Wystarcza dla demo; w wersji produkcyjnej licznik trafiłby do
 * współdzielonego magazynu, bo funkcje serverless skalują się poziomo.
 */

const MAX = Number(process.env.RATE_LIMIT_MAX ?? 100);
const WINDOW_MS = Number(process.env.RATE_LIMIT_WINDOW_MS ?? 10 * 60 * 1000);

interface Entry {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Entry>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
  limit: number;
}

export function checkRateLimit(key: string, now = Date.now()): RateLimitResult {
  for (const [bucketKey, entry] of buckets) {
    if (entry.resetAt <= now) buckets.delete(bucketKey);
  }

  const current = buckets.get(key);

  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return { allowed: true, remaining: MAX - 1, retryAfterSeconds: 0, limit: MAX };
  }

  if (current.count >= MAX) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
      limit: MAX,
    };
  }

  current.count += 1;
  return { allowed: true, remaining: MAX - current.count, retryAfterSeconds: 0, limit: MAX };
}

export function clientKey(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return headers.get("x-real-ip") ?? "nieznany";
}
