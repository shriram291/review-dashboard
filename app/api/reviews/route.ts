import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const limit = Math.min(Number(searchParams.get("limit")) || 20, 100);
  const offset = Number(searchParams.get("offset")) || 0;
  const source = searchParams.get("source") || undefined;
  const includeStats = searchParams.get("stats") === "true";

  const where = source ? { source } : {};

  const [reviews, total] = await Promise.all([
    prisma.review.findMany({
      where,
      orderBy: { reviewDate: "desc" },
      take: limit,
      skip: offset,
    }),
    prisma.review.count({ where }),
  ]);

  let stats = null;
  if (includeStats) {
    const [avg, counts] = await Promise.all([
      prisma.review.aggregate({ where, _avg: { rating: true } }),
      Promise.all(
        [1, 2, 3, 4, 5].map((r) =>
          prisma.review.count({
            where: { ...where, rating: { gte: r, lt: r === 5 ? 5.01 : r + 1 } },
          })
        )
      ),
    ]);

    stats = {
      averageRating: avg._avg.rating,
      ratingCounts: { 1: counts[0], 2: counts[1], 3: counts[2], 4: counts[3], 5: counts[4] },
    };
  }

  return NextResponse.json({ reviews, total, limit, offset, stats });
}