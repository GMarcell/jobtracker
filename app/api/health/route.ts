import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { env } from "@/lib/env";
import { logger } from "@/lib/logger";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const checks: Record<string, "ok" | "error"> = {};
  let healthy = true;

  // 1. Database connectivity
  try {
    await prisma.$queryRaw`SELECT 1`;
    checks.database = "ok";
  } catch (error) {
    checks.database = "error";
    healthy = false;
    logger.error("Health check — database failed", {
      error: error instanceof Error ? error.message : String(error),
    });
  }

  // 2. Environment configuration
  checks.configuration = env.authSecret ? "ok" : "error";
  if (!env.authSecret) {
    healthy = false;
  }

  const statusCode = healthy ? 200 : 503;

  return NextResponse.json(
    {
      status: healthy ? "healthy" : "unhealthy",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: env.nodeEnv,
      checks,
    },
    {
      status: statusCode,
      headers: {
        "Cache-Control": "no-store, must-revalidate",
      },
    }
  );
}
