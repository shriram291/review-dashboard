/**
 * Read queries for the API. Route handlers stay thin; all the SQL lives here.
 */
import { and, asc, desc, eq, sql, type SQL } from "drizzle-orm";
import type { Database } from "./create";
import { products, reviews, ingestRuns } from "./schema";
import type { ReviewsQuery } from "@/lib/validation";

/** A review joined with its product — the shape the dashboard renders. */
export interface ReviewListItem {
  id: number;
  externalId: string;
  rating: number | null;
  title: string | null;
  body: string | null;
  author: string | null;
  country: string | null;
  reviewedAt: Date | null;
  verifiedPurchase: boolean;
  reviewUrl: string | null;
  source: string;
  productId: number;
  productAsin: string;
  productTitle: string;
}

/** Build the WHERE clause shared by the list and count queries. */
function buildFilters(q: ReviewsQuery): SQL | undefined {
  const conds: SQL[] = [];
  if (q.rating !== undefined) conds.push(eq(reviews.rating, q.rating));
  if (q.source) conds.push(eq(reviews.source, q.source));
  if (q.country) conds.push(eq(reviews.country, q.country));
  if (q.productId !== undefined) conds.push(eq(reviews.productId, q.productId));
  return conds.length ? and(...conds) : undefined;
}

export async function getReviews(db: Database, q: ReviewsQuery): Promise<ReviewListItem[]> {
  return db
    .select({
      id: reviews.id,
      externalId: reviews.externalId,
      rating: reviews.rating,
      title: reviews.title,
      body: reviews.body,
      author: reviews.author,
      country: reviews.country,
      reviewedAt: reviews.reviewedAt,
      verifiedPurchase: reviews.verifiedPurchase,
      reviewUrl: reviews.reviewUrl,
      source: reviews.source,
      productId: reviews.productId,
      productAsin: products.asin,
      productTitle: products.title,
    })
    .from(reviews)
    .innerJoin(products, eq(reviews.productId, products.id))
    .where(buildFilters(q))
    // Newest first. external_id breaks ties deterministically, since Amazon
    // gives day precision only. NULLS LAST keeps undated reviews at the bottom.
    .orderBy(sql`${reviews.reviewedAt} DESC NULLS LAST`, asc(reviews.externalId))
    .limit(q.limit)
    .offset(q.offset);
}

/** Total rows matching the same filters (ignoring limit/offset), for meta. */
export async function countReviews(db: Database, q: ReviewsQuery): Promise<number> {
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(reviews)
    .innerJoin(products, eq(reviews.productId, products.id))
    .where(buildFilters(q));
  return row?.count ?? 0;
}

export interface Facets {
  products: { id: number; title: string }[];
  countries: string[];
  sources: string[];
}

/** Distinct values for the filter dropdowns — reflects real data, not a hardcode. */
export async function getFacets(db: Database): Promise<Facets> {
  const [productRows, countryRows, sourceRows] = await Promise.all([
    db.select({ id: products.id, title: products.title }).from(products).orderBy(asc(products.title)),
    db
      .selectDistinct({ country: reviews.country })
      .from(reviews)
      .where(sql`${reviews.country} IS NOT NULL`)
      .orderBy(asc(reviews.country)),
    db.selectDistinct({ source: reviews.source }).from(reviews).orderBy(asc(reviews.source)),
  ]);

  return {
    products: productRows,
    countries: countryRows.map((r) => r.country).filter((c): c is string => c !== null),
    sources: sourceRows.map((r) => r.source),
  };
}

/** Most recent ingest run, for the dashboard's "last refreshed" indicator. */
export async function getLatestRun(db: Database) {
  const [row] = await db
    .select()
    .from(ingestRuns)
    .orderBy(desc(ingestRuns.startedAt))
    .limit(1);
  return row ?? null;
}
