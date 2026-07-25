/**
 * GET /api/reviews
 *
 * The dashboard's single read source. Returns the latest reviews (default 20),
 * newest first, with optional filters. The dashboard reads ONLY from here — it
 * never touches the DB directly or the upstream source on page load.
 *
 *   ?limit=20&offset=0&rating=5&source=amazon.in&country=India&productId=1
 */
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { db } from "@/db/client";
import { getReviews, countReviews } from "@/db/queries";
import { parseReviewsQuery } from "@/lib/validation";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  let query;
  try {
    query = parseReviewsQuery(searchParams);
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json(
        { error: "Invalid query parameters", issues: err.issues },
        { status: 400 }
      );
    }
    throw err;
  }

  try {
    const [data, total] = await Promise.all([
      getReviews(db, query),
      countReviews(db, query),
    ]);

    return NextResponse.json({
      data,
      meta: {
        total,
        limit: query.limit,
        offset: query.offset,
        returned: data.length,
        filters: {
          rating: query.rating ?? null,
          source: query.source ?? null,
          country: query.country ?? null,
          productId: query.productId ?? null,
        },
      },
    });
  } catch (err) {
    console.error("GET /api/reviews failed:", err);
    return NextResponse.json({ error: "Failed to load reviews" }, { status: 500 });
  }
}
