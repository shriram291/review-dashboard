/**
 * The database client used by the APP (route handlers, server components).
 *
 * Marked `server-only` so it can never be pulled into a client bundle, and uses
 * the validated `env` so a bad DATABASE_URL fails at startup. The CLI does NOT
 * use this module (server-only throws under tsx) — it builds its own db via
 * createDb(). Both share the same underlying factory and type.
 *
 * A single pool is cached across dev hot-reloads; without this, Next's dev
 * server would open a new pool on every reload and exhaust Postgres connections.
 */
import "server-only";
import { env } from "@/lib/env";
import { createDb, type Database } from "./create";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as { db?: Database };

export const db = globalForDb.db ?? createDb(env.DATABASE_URL);

if (env.NODE_ENV !== "production") globalForDb.db = db;

export { schema };
