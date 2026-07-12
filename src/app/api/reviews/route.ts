import { NextResponse } from "next/server";
import { getLatestReviews } from "@/lib/reviews/sync-service";

export async function GET() {
  try {
    const reviews = await getLatestReviews(20);

    return NextResponse.json({
      data: reviews,
      count: reviews.length,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load reviews";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
