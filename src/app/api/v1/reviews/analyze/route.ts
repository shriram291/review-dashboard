import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { analyzeSentiments, isGeminiConfigured } from "@/lib/gemini";

export async function POST() {
  try {
    if (!isGeminiConfigured()) {
      return NextResponse.json(
        {
          error:
            "Gemini API key not configured. Add GEMINI_API_KEY to your .env file.",
        },
        { status: 400 }
      );
    }

    const reviewsToAnalyze = await prisma.review.findMany({
      where: { sentiment: null },
      select: { id: true, title: true, body: true },
    });

    if (reviewsToAnalyze.length === 0) {
      return NextResponse.json({
        message: "All reviews already have sentiment analysis.",
        analyzed: 0,
      });
    }

    const progress = await analyzeSentiments(reviewsToAnalyze);

    let updatedCount = 0;
    for (const result of progress.results) {
      await prisma.review.update({
        where: { id: result.id },
        data: { sentiment: result.sentiment },
      });
      updatedCount++;
    }

    if (progress.rateLimited && updatedCount === 0) {
      return NextResponse.json(
        {
          error:
            "Gemini API rate limit exceeded. Your free tier quota may be exhausted. Wait a minute and try again, or check your quota at https://ai.dev/rate-limit",
          analyzed: 0,
          total: reviewsToAnalyze.length,
        },
        { status: 429 }
      );
    }

    const message = progress.rateLimited
      ? `Analyzed ${updatedCount} of ${reviewsToAnalyze.length} reviews before hitting rate limit. Try again in a minute for the rest.`
      : `Analyzed ${updatedCount} reviews.`;

    return NextResponse.json({
      message,
      analyzed: updatedCount,
      total: reviewsToAnalyze.length,
      errors: progress.errors,
    });
  } catch (error) {
    console.error("POST /api/v1/reviews/analyze error:", error);

    const message =
      error instanceof Error ? error.message : "Internal server error";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
