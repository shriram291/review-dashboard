import { prisma } from "./db";
import { Review } from "./types";
import { generateReviewHash } from "./hash";

const MAX_REVIEWS_PER_PRODUCT = 100;

export async function saveReviews(reviews: Review[]) {
  let inserted = 0;
  let skipped = 0;

  for (const review of reviews) {
    const reviewHash = generateReviewHash(review);

    try {
      await prisma.review.create({
        data: {
          author: review.author,
          title: review.title,
          body: review.body,
          rating: review.rating,
          reviewDate: review.reviewDate,
          source: review.source,
          productUrl: review.productUrl,
          reviewHash,
        },
      });

      inserted++;
    } catch (error: any) {
      if (error.code === "P2002") {
        skipped++;
        continue;
      }

      throw error;
    }
  }

  // Keep only the latest 100 reviews for each product
  const productUrls = [...new Set(reviews.map((r) => r.productUrl))];

  for (const productUrl of productUrls) {
    const productReviews = await prisma.review.findMany({
      where: { productUrl },
      orderBy: {
        reviewDate: "desc",
      },
      select: {
        id: true,
      },
    });

    if (productReviews.length > MAX_REVIEWS_PER_PRODUCT) {
      const reviewsToDelete = productReviews.slice(MAX_REVIEWS_PER_PRODUCT);

      await prisma.review.deleteMany({
        where: {
          id: {
            in: reviewsToDelete.map((r) => r.id),
          },
        },
      });
    }
  }

  return {
    inserted,
    skipped,
  };
}