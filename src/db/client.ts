/**
 * The database client used by the app (route handlers, server code).
 *
 * Server-only, and uses the validated `env` so a bad DATABASE_URL fails at
 * startup with a clear message rather than deep inside a query.
 *
 * A single pool is cached across hot-reloads in development — without this,
 * Next's dev server would open a new pool on every reload and exhaust Postgres
 * connections.
 */
import "server-only";
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { env } from "@/lib/env";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as { pool?: Pool };

const pool =
  globalForDb.pool ??
  new Pool({
    connectionString: env.DATABASE_URL,
    max: 10,
  });

if (env.NODE_ENV !== "production") globalForDb.pool = pool;

export const db = drizzle(pool, { schema });
export { schema };
