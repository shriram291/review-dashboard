/**
 * CLI entry point for ingestion.
 *
 *   npx tsx scripts/ingest.ts                 # uses SCRAPE_MODE from .env
 *   SCRAPE_MODE=fixture npx tsx scripts/ingest.ts
 *
 * Builds its own db connection from process.env (it cannot use the server-only
 * app client, which throws under tsx) and calls the shared runIngest().
 */
import "dotenv/config";
import { createDb } from "@/db/create";
import { runIngest } from "@/lib/ingest";
import type { ScrapeMode } from "@/lib/scraper/load-html";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL is not set. Copy .env.example to .env first.");
  process.exit(1);
}

const mode: ScrapeMode = process.env.SCRAPE_MODE === "fixture" ? "fixture" : "live";

const db = createDb(connectionString);

const c = { reset: "\x1b[0m", bold: "\x1b[1m", green: "\x1b[32m", red: "\x1b[31m", yellow: "\x1b[33m", grey: "\x1b[90m" };

console.log(`\n${c.bold}Ingest — mode=${mode}${c.reset}\n`);

const report = await runIngest(db, { mode, trigger: "manual" });

for (const p of report.products) {
  const line = p.error
    ? `${c.red}✗ ${p.asin}  ${p.error}${c.reset}`
    : `${c.green}✓${c.reset} ${p.asin}  ${c.grey}(${p.via})${c.reset}  fetched ${p.fetched}, ` +
      `${c.bold}+${p.inserted} new${c.reset}, ${p.updated} updated, ${p.skipped} skipped`;
  console.log(`  ${line}`);
}

const statusColor =
  report.status === "success" ? c.green : report.status === "partial" ? c.yellow : c.red;
console.log(
  `\n${statusColor}${report.status.toUpperCase()}${c.reset} in ${report.durationMs}ms  |  ` +
    `fetched ${report.fetched}, +${report.inserted} new, ${report.updated} updated, ${report.skipped} skipped`
);
if (report.errors.length) {
  console.log(`${c.red}${report.errors.length} product(s) failed${c.reset}`);
}
console.log("");

process.exit(report.status === "error" ? 1 : 0);
