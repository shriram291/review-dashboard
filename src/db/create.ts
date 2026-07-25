/**
 * Database factory — deliberately NOT `server-only`.
 *
 * The ingest pipeline runs in two runtimes: the Next server (API route) and the
 * tsx CLI. `server-only` throws under tsx, so the shared, reusable connection
 * logic lives here without that guard. The `server-only` guard is applied at the
 * app boundary instead (see client.ts).
 *
 * This module still cannot be bundled for the browser: it imports `pg`, a native
 * dependency, so any client component importing it fails the build regardless.
 */
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "./schema";

export function createDb(connectionString: string, max = 10) {
  const pool = new Pool({ connectionString, max });
  return drizzle(pool, { schema });
}

/** The concrete Drizzle database type, shared by the app client and the CLI. */
export type Database = ReturnType<typeof createDb>;
