/**
 * CORS configuration and header generation for API routes.
 *
 * Origins are sourced from:
 *   1. The CORS_ORIGINS env var (comma-separated)
 *   2. The NEXTAUTH_URL env var (always included)
 *   3. In development, common localhost origins are auto-added
 *
 * Usage in middleware.ts handles preflight OPTIONS requests and
 * attaches CORS headers to every API response.
 */

export interface CorsConfig {
  allowedOrigins: string[];
  allowMethods: string[];
  allowHeaders: string[];
  exposeHeaders: string[];
  allowCredentials: boolean;
  maxAge: number;
}

const DEFAULT_ALLOW_METHODS = ["GET", "POST", "PATCH", "DELETE", "OPTIONS"];
const DEFAULT_ALLOW_HEADERS = [
  "Content-Type",
  "Authorization",
  "X-Requested-With",
  "X-CSRF-Token",
];
const DEFAULT_EXPOSE_HEADERS = ["X-RateLimit-Remaining", "X-RateLimit-Reset"];

/**
 * Build the CORS configuration from environment variables.
 */
export function getCorsConfig(): CorsConfig {
  // Parse comma-separated allowed origins from env
  const envOrigins = (process.env.CORS_ORIGINS || "")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);

  const origins = new Set<string>();

  // Always include NEXTAUTH_URL (the app's own origin)
  if (process.env.NEXTAUTH_URL) {
    origins.add(process.env.NEXTAUTH_URL.replace(/\/$/, ""));
  }

  // Add explicitly configured origins
  for (const origin of envOrigins) {
    origins.add(origin.replace(/\/$/, ""));
  }

  // In development, allow common localhost variants
  if (
    process.env.NODE_ENV === "development" ||
    process.env.NODE_ENV === "test"
  ) {
    origins.add("http://localhost:3000");
    origins.add("http://localhost:3001");
    origins.add("http://127.0.0.1:3000");
  }

  return {
    allowedOrigins: Array.from(origins),
    allowMethods: DEFAULT_ALLOW_METHODS,
    allowHeaders: DEFAULT_ALLOW_HEADERS,
    exposeHeaders: DEFAULT_EXPOSE_HEADERS,
    allowCredentials: true,
    maxAge: 86_400, // 24 hours
  };
}

/**
 * Determine whether the request's origin is allowed.
 */
export function isOriginAllowed(
  origin: string,
  allowedOrigins: string[]
): boolean {
  if (!origin) return false;
  if (allowedOrigins.includes("*")) return true;
  return allowedOrigins.includes(origin);
}

/**
 * Build the CORS headers for a given request.
 * Returns an empty object if the origin is not allowed
 * (callers should still respond but without CORS headers).
 */
export function getCorsHeaders(
  request: Request
): Record<string, string> {
  const config = getCorsConfig();
  const origin = request.headers.get("origin") || "";
  const headers: Record<string, string> = {};

  if (!isOriginAllowed(origin, config.allowedOrigins)) {
    // Denied — still include a Vary header so caches handle it correctly
    headers["Vary"] = "Origin";
    return headers;
  }

  headers["Access-Control-Allow-Origin"] = origin;
  headers["Vary"] = "Origin";

  if (config.allowCredentials) {
    headers["Access-Control-Allow-Credentials"] = "true";
  }

  // Non-preflight responses only need Allow-Origin + Allow-Credentials.
  // The remaining headers are required for preflight (OPTIONS) responses.
  if (request.method === "OPTIONS") {
    headers["Access-Control-Allow-Methods"] = config.allowMethods.join(", ");
    headers["Access-Control-Allow-Headers"] = config.allowHeaders.join(", ");
    headers["Access-Control-Max-Age"] = String(config.maxAge);
  }

  if (config.exposeHeaders.length > 0) {
    headers["Access-Control-Expose-Headers"] = config.exposeHeaders.join(", ");
  }

  return headers;
}

/**
 * Create a 204 No Content response for OPTIONS preflight requests.
 */
export function optionsResponse(request: Request): Response {
  const headers = getCorsHeaders(request);

  // If origin was denied, still return 204 but without CORS headers
  return new Response(null, {
    status: 204,
    headers,
  });
}
