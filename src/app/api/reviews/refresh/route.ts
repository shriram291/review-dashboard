import { NextResponse } from "next/server";
import { refreshReviews } from "@/lib/reviews/ingest";

export const maxDuration = 60;

export async function POST() {
  const result = await refreshReviews();
  const status = result.totals.failedCount > 0 ? 207 : 200;

  return NextResponse.json(result, { status });
}
