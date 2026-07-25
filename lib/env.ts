/**
 * Environment variable validation and configuration.
 * Validates required env vars at startup to fail fast in production.
 */

const requiredVars = [
  "DATABASE_URL",
  "AUTH_SECRET",
  "NEXTAUTH_URL",
] as const;

const optionalVars = [
  "GROQ_API_KEY",
  "CORS_ORIGINS",
] as const;

type EnvConfig = {
  databaseUrl: string;
  authSecret: string;
  nextauthUrl: string;
  groqApiKey: string | undefined;
  corsOrigins: string;
  nodeEnv: "development" | "production" | "test";
  isProduction: boolean;
  isDevelopment: boolean;
  isTest: boolean;
};

function validateEnv(): EnvConfig {
  const nodeEnv = (process.env.NODE_ENV || "development") as EnvConfig["nodeEnv"];
  const isProduction = nodeEnv === "production";
  const isDevelopment = nodeEnv === "development";
  const isTest = nodeEnv === "test";

  // In production, fail hard on missing required vars
  if (isProduction) {
    const missing: string[] = [];
    for (const key of requiredVars) {
      if (!process.env[key]) {
        missing.push(key);
      }
    }
    if (missing.length > 0) {
      throw new Error(
        `Missing required environment variables: ${missing.join(", ")}`
      );
    }
  }

  // In dev/test, warn but don't crash
  if (!isProduction) {
    for (const key of requiredVars) {
      if (!process.env[key]) {
        console.warn(`[env] Warning: ${key} is not set`);
      }
    }
    if (!process.env.GROQ_API_KEY) {
      console.warn("[env] Warning: GROQ_API_KEY is not set — AI tailoring will fail");
    }
  }

  return {
    databaseUrl: process.env.DATABASE_URL || "",
    authSecret: process.env.AUTH_SECRET || "",
    nextauthUrl: process.env.NEXTAUTH_URL || "",
    groqApiKey: process.env.GROQ_API_KEY,
    corsOrigins: process.env.CORS_ORIGINS || "",
    nodeEnv,
    isProduction,
    isDevelopment,
    isTest,
  };
}

export const env = validateEnv();
