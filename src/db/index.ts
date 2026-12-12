import { drizzle } from "drizzle-orm/node-postgres";
import { Pool, type PoolConfig } from "pg";

const databaseUrl = process.env.DATABASE_URL;

// Allow `next build` to succeed when DATABASE_URL is only injected at runtime
// (e.g. Railway/Render/Docker builds). Runtime requests still require it.
if (!databaseUrl && process.env.NEXT_PHASE !== "phase-production-build") {
  throw new Error("DATABASE_URL is required");
}

function buildPoolConfig(connectionString: string | undefined): PoolConfig {
  if (!connectionString) return {};
  const config: PoolConfig = { connectionString };

  try {
    const parsed = new URL(connectionString);
    const isLocal =
      parsed.hostname === "localhost" ||
      parsed.hostname === "127.0.0.1" ||
      parsed.hostname === "::1";
    const hasSslMode = parsed.searchParams.has("sslmode");

    // Managed PostgreSQL hosts (Render, Railway, etc.) typically require TLS.
    // If sslmode is already in the URL (e.g. Neon's ?sslmode=require), let pg handle it.
    if (!isLocal && !hasSslMode) {
      config.ssl = { rejectUnauthorized: false };
    }
  } catch {
    // Non-standard connection string; pass through to pg as-is.
  }

  return config;
}

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
};

export const pool =
  globalForDb.__arenaNextJsPostgresqlPool ?? new Pool(buildPoolConfig(databaseUrl));

if (process.env.NODE_ENV !== "production") {
  globalForDb.__arenaNextJsPostgresqlPool = pool;
}

export const db = drizzle(pool);
