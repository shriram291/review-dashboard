/**
 * Query-param validation for the reviews API.
 *
 * Lives in its own module (no server-only, no DB) so the client can reuse the
 * same schema/types when building filter requests in the UI. zod coerces the
 * string params from the URL into typed values, and rejects bad input so the
 * route returns a clean 400 instead of a 500 from the database.
 */
import { z } from "zod";

export const DEFAULT_LIMIT = 20;
export const MAX_LIMIT = 100;

export const reviewsQuerySchema = z.object({
  // Cap prevents `?limit=999999` from being a trivial DoS; default is the
  // required "latest 20".
  limit: z.coerce.number().int().min(1).max(MAX_LIMIT).default(DEFAULT_LIMIT),
  offset: z.coerce.number().int().min(0).default(0),
  rating: z.coerce.number().int().min(1).max(5).optional(),
  source: z.string().trim().min(1).optional(),
  country: z.string().trim().min(1).optional(),
  productId: z.coerce.number().int().positive().optional(),
});

export type ReviewsQuery = z.infer<typeof reviewsQuerySchema>;

/** Parse a URLSearchParams into a validated query, or throw a ZodError. */
export function parseReviewsQuery(searchParams: URLSearchParams): ReviewsQuery {
  return reviewsQuerySchema.parse(Object.fromEntries(searchParams));
}
