import { config } from "dotenv";
import type { Config } from "drizzle-kit";

config({ path: ".env.local" });

const dbUrl = process.env.DATABASE_URL!;

export default {
  schema: "./drizzle/schema.ts",
  out: "./drizzle/migrations",
  dialect: "postgresql",
  dbCredentials: {
    url: dbUrl,
  },
  verbose: true,
  strict: true,
} satisfies Config;
