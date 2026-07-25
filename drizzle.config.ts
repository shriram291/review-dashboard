/**
 * drizzle-kit configuration (generate + migrate + studio).
 *
 * Runs in plain Node, NOT inside Next.js — so it reads .env via dotenv directly
 * rather than importing src/lib/env.ts, which is `server-only` and would throw
 * outside the Next runtime.
 */
import "dotenv/config";
import { defineConfig } from "drizzle-kit";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set. Copy .env.example to .env first.");
}

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: { url: process.env.DATABASE_URL },
  // Keep generated SQL readable and reviewable.
  verbose: true,
  strict: true,
});
