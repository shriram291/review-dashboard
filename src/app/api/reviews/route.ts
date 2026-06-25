import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const querySchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(20),
  rating: z.coerce.number().int().min(1).max(5).optional(),
  source: z.string().trim().min(1).optional(),
});

export async function GET(request: Request) {
  const url = new URL(request.url);
  const parsed = querySchema.safeParse(Object.fromEntries(url.searchParams));

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid query parameters", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const { limit, rating, source } = parsed.data;

  const reviews = await prisma.review.findMany({
    take: limit,
    where: {
      ...(rating ? { rating } : {}),
      ...(source ? { source } : {}),
    },
    orderBy: [{ reviewDate: "desc" }, { fetchedAt: "desc" }],
    include: {
      productSource: {
        select: {
          name: true,
        },
      },
    },
  });

  return NextResponse.json({
    reviews: reviews.map((review) => ({
      id: review.id,
      rating: review.rating,
      title: review.title,
      body: review.body,
      author: review.author,
      date: review.reviewDate.toISOString(),
      source: review.source,
      sourceUrl: review.sourceUrl,
      product: review.productSource.name,
      fetchedAt: review.fetchedAt.toISOString(),
    })),
  });
}
