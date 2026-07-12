import { NextResponse } from "next/server";
import { getLatestReviews } from "@/actions/reviewActions";

export async function GET() {
  try {
    const data = await getLatestReviews();
    return NextResponse.json({ success: true, data });
  } catch (error) {
    if (
      error instanceof Error &&
      ((error as { digest?: string }).digest === "HANGING_PROMISE_REJECTION" ||
        error.message.includes("DynamicServerError"))
    ) {
      throw error;
    }
    console.error("API Error in GET /api/reviews:", error);
    return NextResponse.json(
      {
        success: false,
        error: (error as Error).message || "Failed to fetch reviews",
      },
      { status: 500 },
    );
  }
}
