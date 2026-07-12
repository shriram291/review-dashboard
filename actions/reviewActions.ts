"use server";

import { cacheLife, cacheTag, updateTag } from "next/cache";
import { db } from "@/drizzle";
import { reviews } from "@/drizzle/schema";
import { analyzeReview } from "@/lib/reviewAnalyzer";
import { scrapeAllReviews } from "@/lib/scraper";

export interface SyncStats {
  success: boolean;
  insertedCount: number;
  totalFetched: number;
  fallbackCount: number;
  warnings: string[];
}

export async function refreshReviewsAction(): Promise<SyncStats> {
  const stats: SyncStats = {
    success: false,
    insertedCount: 0,
    totalFetched: 0,
    fallbackCount: 0,
    warnings: [],
  };

  try {
    // 1. Scrape all products in parallel (async-parallel pattern)
    const results = await scrapeAllReviews();

    const allReviewsToInsert = [];

    for (const res of results) {
      stats.totalFetched += res.reviews.length;
      if (res.isFallback) {
        stats.fallbackCount++;
        if (res.error) {
          stats.warnings.push(
            `Fallback activated for ASIN ${res.asin}: ${res.error}`,
          );
        }
      }
      allReviewsToInsert.push(...res.reviews);
    }

    if (allReviewsToInsert.length > 0) {
      // 2. Optimization: Get existing review IDs to avoid analyzing duplicates
      const existing = await db.query.reviews.findMany({
        columns: {
          reviewId: true,
        },
      });
      const existingIds = new Set(existing.map((r) => r.reviewId));

      // Filter only new reviews
      const newReviews = allReviewsToInsert.filter(
        (r) => !existingIds.has(r.reviewId),
      );

      if (newReviews.length > 0) {
        // 3. Analyze new reviews in parallel using LangGraph & DeepSeek
        const analyzedReviews = await Promise.all(
          newReviews.map(async (r) => {
            const analysis = await analyzeReview(r.title || "", r.body);
            return {
              ...r,
              sentiment: analysis.sentiment,
              tags: analysis.tags,
            };
          }),
        );

        // 4. Perform batch insertion
        const beforeCount = await db.$count(reviews);

        await db
          .insert(reviews)
          .values(
            analyzedReviews.map((r) => ({
              rating: r.rating,
              title: r.title,
              body: r.body,
              author: r.author,
              date: r.date,
              source: r.source,
              asin: r.asin,
              reviewId: r.reviewId,
              sentiment: r.sentiment,
              tags: r.tags,
            })),
          )
          .onConflictDoNothing({ target: reviews.reviewId });

        const afterCount = await db.$count(reviews);
        stats.insertedCount = afterCount - beforeCount;
      }
    }

    updateTag("reviews");

    stats.success = true;
  } catch (error) {
    console.error("Sync failed:", error);
    stats.warnings.push(`Sync failed completely: ${(error as Error).message}`);
  }

  return stats;
}

export async function getLatestReviews() {
  "use cache";
  cacheLife("seconds");
  cacheTag("reviews");

  try {
    return await db.query.reviews.findMany({
      orderBy: { date: "desc" },
      limit: 20,
    });
  } catch (error) {
    console.warn(
      "⚠️ Database connection failed during compilation or execution:",
      error,
    );
    return [];
  }
}

export async function getAllReviews() {
  "use cache";
  cacheLife("seconds");
  cacheTag("reviews");

  try {
    return await db.query.reviews.findMany({
      orderBy: { date: "desc" },
    });
  } catch (error) {
    console.warn(
      "⚠️ Database connection failed during compilation or execution:",
      error,
    );
    return [];
  }
}
