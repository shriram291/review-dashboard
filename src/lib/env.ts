/**
 * Validated environment configuration.
 *
 * Parses process.env ONCE, at module load, and throws a clear error if anything
 * required is missing or malformed. Without this, a missing DATABASE_URL is just
 * `undefined` and only blows up later as an opaque pg connection error deep in a
 * request — this turns that into an actionable message at startup.
 *
 * Server-only: this reads secrets and must never be imported into client code.
 */
import "server-only";
import { z } from "zod";

const envSchema = z.object({
  // A single malformed URL here is the most common "works on mine" failure, so
  // it is validated as a real URL rather than just a non-empty string.
  DATABASE_URL: z.string().url("DATABASE_URL must be a valid postgres:// URL"),

  // Enum, not string: a typo like `fixtures` should fail loudly, not silently
  // fall through to the wrong branch at scrape time.
  SCRAPE_MODE: z.enum(["live", "fixture"]).default("live"),

  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const issues = parsed.error.issues
    .map((i) => `  - ${i.path.join(".") || "(root)"}: ${i.message}`)
    .join("\n");
  throw new Error(
    `Invalid environment configuration:\n${issues}\n\n` +
      `Did you copy .env.example to .env?  cp .env.example .env`
  );
}

export const env = parsed.data;
export type Env = typeof env;
