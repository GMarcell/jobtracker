import { NextResponse } from "next/server";
import { logger } from "@/lib/logger";

/**
 * In-memory rate limiter for API routes.
 * Tracks request counts per IP and resets after the window.
 *
 * Note: For multi-instance production deployments, replace this
 * with an external store like Redis (via @upstash/ratelimit or similar).
 */

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const store = new Map<string, RateLimitEntry>();

// Clean up expired entries every 60 seconds
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of store.entries()) {
    if (entry.resetAt < now) {
      store.delete(key);
    }
  }
}, 60_000);

/** Check if this IP is rate-limited. In test mode, rate limiting is disabled. */
export function checkRateLimit(
  ip: string,
  options: { limit?: number; windowMs?: number } = {}
): { allowed: boolean; remaining: number; resetAt: number } {
  // Disable rate limiting in test mode
  if (process.env.NODE_ENV === "test" || process.env.VITEST) {
    return { allowed: true, remaining: 999, resetAt: Date.now() + 60_000 };
  }

  const limit = options.limit ?? 60;
  const windowMs = options.windowMs ?? 60_000; // 1 minute default
  const now = Date.now();

  const existing = store.get(ip);
  if (!existing || existing.resetAt < now) {
    store.set(ip, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, resetAt: now + windowMs };
  }

  existing.count++;
  if (existing.count > limit) {
    return { allowed: false, remaining: 0, resetAt: existing.resetAt };
  }

  return { allowed: true, remaining: limit - existing.count, resetAt: existing.resetAt };
}

/**
 * Extract client IP from request headers, considering proxies.
 */
export function getClientIP(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  const realIp = request.headers.get("x-real-ip");
  if (realIp) {
    return realIp;
  }
  return "127.0.0.1";
}

/**
 * Return a standardized error response.
 */
export function errorResponse(
  message: string,
  status: number = 500,
  meta?: Record<string, unknown>
): NextResponse {
  if (status >= 500) {
    logger.error(`API ${status}: ${message}`, meta);
  } else {
    logger.warn(`API ${status}: ${message}`, meta);
  }

  return NextResponse.json({ error: message }, { status });
}

/**
 * Add cache-control headers to GET responses.
 */
export function cachedResponse<T>(
  data: T,
  options: { public?: boolean; maxAge?: number; staleWhileRevalidate?: number } = {}
): NextResponse {
  const isPublic = options.public ?? true;
  const maxAge = options.maxAge ?? 60;
  const swr = options.staleWhileRevalidate ?? 30;

  const cacheControl = isPublic
    ? `public, s-maxage=${maxAge}, stale-while-revalidate=${swr}`
    : `private, no-cache, no-store, must-revalidate`;

  return NextResponse.json(data, {
    headers: {
      "Cache-Control": cacheControl,
    },
  });
}

/**
 * Parse JSON body safely, returning null on failure.
 */
export async function parseJSON<T>(request: Request): Promise<T | null> {
  try {
    return (await request.json()) as T;
  } catch {
    return null;
  }
}
