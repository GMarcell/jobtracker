import { PrismaClient } from "@prisma/client";
import { logger } from "@/lib/logger";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

function createPrismaClient() {
  const client = new PrismaClient({
    log: [
      { level: "warn", emit: "event" },
      { level: "error", emit: "event" },
    ],
  });

  // Log slow or failed queries in all environments
  client.$on("warn" as never, (e: any) => {
    logger.warn("Prisma warning", { message: e.message, target: e.target });
  });

  client.$on("error" as never, (e: any) => {
    logger.error("Prisma error", { message: e.message, target: e.target });
  });

  // Log all queries in development (not production, to avoid perf impact)
  if (process.env.NODE_ENV !== "production" && process.env.LOG_LEVEL === "debug") {
    client.$on("query" as never, (e: any) => {
      logger.debug("Prisma query", {
        query: e.query,
        params: e.params,
        duration: `${e.duration}ms`,
      });
    });
  }

  return client;
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
