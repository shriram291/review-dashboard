import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const reviews = await prisma.review.findMany();

  const totalReviews = reviews.length;

  const averageRating =
  totalReviews === 0
    ? 0
    : reviews.reduce(
        (sum: number, r: (typeof reviews)[number]) => sum + r.rating,
        0
      ) / totalReviews;

  const fiveStar = reviews.filter((r) => r.rating >= 5).length;
  const fourStar = reviews.filter((r) => r.rating >= 4 && r.rating < 5).length;
  const threeStar = reviews.filter((r) => r.rating >= 3 && r.rating < 4).length;
  const twoStar = reviews.filter((r) => r.rating >= 2 && r.rating < 3).length;
  const oneStar = reviews.filter((r) => r.rating < 2).length;

  return NextResponse.json({
    totalReviews,
    averageRating,
    fiveStar,
    fourStar,
    threeStar,
    twoStar,
    oneStar,
  });
}