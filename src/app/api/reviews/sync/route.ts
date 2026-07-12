import { NextResponse } from "next/server";
import { syncReviews } from "@/lib/reviews/sync-service";

export const runtime = "nodejs";

export async function POST() {
  try {
    const summary = await syncReviews();
    const statusCode = summary.status === "failed" ? 502 : 200;

    return NextResponse.json(summary, { status: statusCode });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to sync reviews";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
