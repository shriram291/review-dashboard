import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { scrapeAmazon } from "@/lib/scraper";
import { saveReviews } from "@/lib/reviewService";

export async function GET() {
  try {
    const reviews = await scrapeAmazon();

    console.log(`Scraped ${reviews.length} reviews`);

    const result = await saveReviews(reviews);

    const dbCount = await prisma.review.count();

    return NextResponse.json({
      success: true,
      scraped: reviews.length,
      inserted: result.inserted,
      skipped: result.skipped,
      dbCount,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unknown error occurred",
      },
      {
        status: 500,
      }
    );
  }
}