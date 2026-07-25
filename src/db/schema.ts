/**
 * Database schema — the single source of truth for both the migration SQL
 * (via `drizzle-kit generate`) and the query types used across the app.
 */
import {
  pgTable,
  serial,
  integer,
  text,
  boolean,
  timestamp,
  jsonb,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";

/* -------------------------------------------------------------- products */

export const products = pgTable(
  "products",
  {
    id: serial("id").primaryKey(),
    // Amazon's product id (e.g. B07RQW6SD5). Natural key — unique per product.
    asin: text("asin").notNull(),
    title: text("title").notNull(),
    // Room for other stores later; today everything is amazon.in.
    source: text("source").notNull().default("amazon.in"),
    sourceUrl: text("source_url"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("products_source_asin_unq").on(t.source, t.asin)]
);

/* --------------------------------------------------------------- reviews */

export const reviews = pgTable(
  "reviews",
  {
    id: serial("id").primaryKey(),

    // Amazon's review id (e.g. R3MREMM44FBS0C). The dedup key.
    externalId: text("external_id").notNull(),

    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),

    source: text("source").notNull().default("amazon.in"),

    // All content fields are nullable on purpose: a parse miss on one field
    // should degrade that field, not drop the whole review.
    rating: integer("rating"), // 1..5
    title: text("title"),
    body: text("body"),
    author: text("author"),
    country: text("country"),

    // The review's OWN date (when the customer wrote it). What we sort by.
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    // The original date string ("Reviewed in India on 5 June 2021"), kept so a
    // parsing regression can be diagnosed against real input.
    rawDate: text("raw_date"),

    verifiedPurchase: boolean("verified_purchase").notNull().default(false),
    reviewUrl: text("review_url"),

    // When WE first captured it — set once, never touched on conflict.
    firstSeenAt: timestamp("first_seen_at", { withTimezone: true }).notNull().defaultNow(),
    // Bumped on every ingest that still sees this review: proof it is still
    // live upstream, and proof the cron ran.
    lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    // THE dedup constraint. Composite (not external_id alone) so it stays
    // correct if a second source is ever added. Powers ON CONFLICT DO UPDATE.
    uniqueIndex("reviews_source_external_id_unq").on(t.source, t.externalId),
    // Supports the core query: latest 20, newest first.
    index("reviews_reviewed_at_idx").on(t.reviewedAt),
  ]
);

/* ----------------------------------------------------------- ingest_runs */

/**
 * One row per ingestion run — the audit log. Makes the cron/refresh auditable
 * and feeds a "last refreshed" indicator on the dashboard.
 */
export const ingestRuns = pgTable("ingest_runs", {
  id: serial("id").primaryKey(),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
  finishedAt: timestamp("finished_at", { withTimezone: true }),
  // 'success' = all products ok, 'partial' = some failed, 'error' = run failed.
  status: text("status").notNull().default("success"),
  // How it was triggered: 'manual' (CLI), 'api' (refresh button), 'cron'.
  trigger: text("trigger").notNull().default("manual"),
  fetched: integer("fetched").notNull().default(0),
  inserted: integer("inserted").notNull().default(0),
  updated: integer("updated").notNull().default(0),
  skipped: integer("skipped").notNull().default(0),
  // Per-product errors: [{ product, error }]. Null when the run was clean.
  errors: jsonb("errors").$type<{ product: string; error: string }[]>(),
});

/* ------------------------------------------------------------------ types */

export type Product = typeof products.$inferSelect;
export type NewProduct = typeof products.$inferInsert;
export type Review = typeof reviews.$inferSelect;
export type NewReview = typeof reviews.$inferInsert;
export type IngestRun = typeof ingestRuns.$inferSelect;
export type NewIngestRun = typeof ingestRuns.$inferInsert;
