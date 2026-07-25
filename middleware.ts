import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getCorsHeaders, optionsResponse } from "@/lib/cors";

export function middleware(request: NextRequest) {
  // Only apply CORS handling to API routes
  if (!request.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.next();
  }

  // Handle preflight OPTIONS requests
  if (request.method === "OPTIONS") {
    return optionsResponse(request);
  }

  // For all other API requests, add CORS headers to the response
  const corsHeaders = getCorsHeaders(request);
  const response = NextResponse.next();

  for (const [key, value] of Object.entries(corsHeaders)) {
    if (value) {
      response.headers.set(key, value);
    }
  }

  return response;
}

export const config = {
  matcher: ["/api/:path*"],
};
