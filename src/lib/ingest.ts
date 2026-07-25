/**
 * Ingestion pipeline: fetch -> parse -> dedup-upsert into Postgres.
 *
 * Runtime-agnostic by design: it receives a `db` instance (dependency
 * injection) rather than importing the server-only app client, so the exact
 * same code runs from the Next API route AND the tsx CLI.
 *
 * Guarantees:
 *   - one product failing never aborts the others (per-product try/catch)
 *   - re-running is idempotent — dedup via ON CONFLICT (source, external_id)
 *   - every run is recorded in `ingest_runs` for auditability
 */
import { sql } from "drizzle-orm";
import type { Database } from "@/db/create";
import { products, reviews, ingestRuns } from "@/db/schema";
import { PRODUCTS, SOURCE, productUrl } from "@/lib/scraper/products";
import { loadProductHtml, type ScrapeMode } from "@/lib/scraper/load-html";
import { parseReviews } from "@/lib/scraper/parse-reviews";
import { isScraperError } from "@/lib/scraper/errors";

export type IngestTrigger = "manual" | "api" | "cron";
export type IngestStatus = "success" | "partial" | "error";

export interface ProductResult {
  asin: string;
  title: string;
  via?: ScrapeMode;
  fetched: number; // reviews parsed
  inserted: number; // new rows
  updated: number; // existing rows refreshed
  skipped: number; // reviews dropped as unusable
  error?: string;
}

export interface IngestReport {
  status: IngestStatus;
  trigger: IngestTrigger;
  mode: ScrapeMode;
  startedAt: Date;
  finishedAt: Date;
  durationMs: number;
  fetched: number;
  inserted: number;
  updated: number;
  skipped: number;
  products: ProductResult[];
  errors: { product: string; error: string }[];
}

export interface IngestOptions {
  mode: ScrapeMode;
  trigger?: IngestTrigger;
}

/** Insert the product if new, otherwise refresh its title; return its id. */
async function upsertProduct(db: Database, asin: string, title: string): Promise<number> {
  const [row] = await db
    .insert(products)
    .values({ asin, title, source: SOURCE, sourceUrl: productUrl(asin) })
    .onConflictDoUpdate({
      target: [products.source, products.asin],
      set: { title, sourceUrl: productUrl(asin), updatedAt: sql`now()` },
    })
    .returning({ id: products.id });
  return row.id;
}

/**
 * Upsert a batch of reviews for one product. Returns how many were newly
 * inserted vs updated, using the Postgres `xmax = 0` trick: a freshly inserted
 * row has xmax 0, an updated row does not.
 */
async function upsertReviews(
  db: Database,
  productId: number,
  parsed: ReturnType<typeof parseReviews>["reviews"]
): Promise<{ inserted: number; updated: number }> {
  if (parsed.length === 0) return { inserted: 0, updated: 0 };

  const rows = parsed.map((r) => ({
    externalId: r.externalId,
    productId,
    source: r.source,
    rating: r.rating,
    title: r.title,
    body: r.body,
    author: r.author,
    country: r.country,
    reviewedAt: r.reviewedAt,
    rawDate: r.rawDate,
    verifiedPurchase: r.verifiedPurchase,
    reviewUrl: r.reviewUrl,
  }));

  const result = await db
    .insert(reviews)
    .values(rows)
    .onConflictDoUpdate({
      target: [reviews.source, reviews.externalId],
      set: {
        // Refresh everything that can change upstream...
        rating: sql`excluded.rating`,
        title: sql`excluded.title`,
        body: sql`excluded.body`,
        author: sql`excluded.author`,
        country: sql`excluded.country`,
        reviewedAt: sql`excluded.reviewed_at`,
        rawDate: sql`excluded.raw_date`,
        verifiedPurchase: sql`excluded.verified_purchase`,
        reviewUrl: sql`excluded.review_url`,
        // ...and bump last_seen_at. first_seen_at is intentionally NOT set here,
        // so "when we first captured it" is preserved across runs.
        lastSeenAt: sql`now()`,
      },
    })
    .returning({ inserted: sql<boolean>`(xmax = 0)` });

  const inserted = result.filter((r) => r.inserted).length;
  return { inserted, updated: result.length - inserted };
}

/** Run one ingestion pass over all products in the catalog. */
export async function runIngest(db: Database, opts: IngestOptions): Promise<IngestReport> {
  const trigger = opts.trigger ?? "manual";
  const startedAt = new Date();
  const productResults: ProductResult[] = [];
  const errors: { product: string; error: string }[] = [];

  for (const product of PRODUCTS) {
    const res: ProductResult = {
      asin: product.asin,
      title: product.title,
      fetched: 0,
      inserted: 0,
      updated: 0,
      skipped: 0,
    };

    try {
      const { html, via } = await loadProductHtml(product.asin, opts.mode);
      res.via = via;

      const { reviews: parsed, warnings } = parseReviews(html);
      res.fetched = parsed.length;
      res.skipped = warnings.length;

      const productId = await upsertProduct(db, product.asin, product.title);
      const { inserted, updated } = await upsertReviews(db, productId, parsed);
      res.inserted = inserted;
      res.updated = updated;
    } catch (err) {
      // Per-product isolation: record and keep going.
      const message = isScraperError(err)
        ? `[${err.kind}] ${err.message}`
        : err instanceof Error
          ? err.message
          : String(err);
      res.error = message;
      errors.push({ product: product.asin, error: message });
    }

    productResults.push(res);
  }

  const finishedAt = new Date();
  const succeeded = productResults.filter((r) => !r.error).length;
  const status: IngestStatus =
    errors.length === 0 ? "success" : succeeded === 0 ? "error" : "partial";

  const totals = productResults.reduce(
    (acc, r) => ({
      fetched: acc.fetched + r.fetched,
      inserted: acc.inserted + r.inserted,
      updated: acc.updated + r.updated,
      skipped: acc.skipped + r.skipped,
    }),
    { fetched: 0, inserted: 0, updated: 0, skipped: 0 }
  );

  // Record the run for auditability / "last refreshed".
  await db.insert(ingestRuns).values({
    startedAt,
    finishedAt,
    status,
    trigger,
    fetched: totals.fetched,
    inserted: totals.inserted,
    updated: totals.updated,
    skipped: totals.skipped,
    errors: errors.length ? errors : null,
  });

  return {
    status,
    trigger,
    mode: opts.mode,
    startedAt,
    finishedAt,
    durationMs: finishedAt.getTime() - startedAt.getTime(),
    ...totals,
    products: productResults,
    errors,
  };
}
