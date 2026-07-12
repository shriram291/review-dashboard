import { prisma } from "@/lib/db";
import { fetchProductReviews } from "@/lib/reviews/amazon-fetcher";
import {
  LEGACY_MOCK_ID_PREFIXES,
  OBSOLETE_ASINS,
  resolveAsinFromUrl,
} from "@/lib/reviews/mock-data";
import { PRODUCT_URLS } from "@/lib/reviews/types";

export interface SyncSummary {
  status: "success" | "partial" | "failed";
  fetchedCount: number;
  newCount: number;
  warnings: string[];
  usedMock: boolean;
  message: string;
}

function reviewsPerProduct(): number {
  const raw = process.env.SYNC_REVIEWS_PER_PRODUCT;
  const parsed = raw ? Number.parseInt(raw, 10) : 30;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 30;
}

export async function syncReviews(): Promise<SyncSummary> {
  const limit = reviewsPerProduct();
  const warnings: string[] = [];
  let fetchedCount = 0;
  let newCount = 0;
  let usedMock = false;

  const syncLog = await prisma.syncLog.create({
    data: { status: "running", message: "Sync started" },
  });

  try {
    for (const productUrl of PRODUCT_URLS) {
      const result = await fetchProductReviews(productUrl, limit);
      fetchedCount += result.reviews.length;
      warnings.push(...result.warnings);
      usedMock = usedMock || result.usedMock;

      const currentAsin = resolveAsinFromUrl(productUrl);
      const activeExternalIds = result.reviews.map((r) => r.externalId);

      const mockIdFilters = [
        { externalId: { startsWith: "mock-" as const } },
        ...LEGACY_MOCK_ID_PREFIXES.map((prefix) => ({
          externalId: { startsWith: prefix },
        })),
      ];

      let removedCount = 0;

      const obsoleteRemoved = await prisma.review.deleteMany({
        where: {
          source: "amazon",
          productUrl,
          OR: [
            { productAsin: { in: [...OBSOLETE_ASINS] } },
            ...(currentAsin ? [{ productAsin: { not: currentAsin } }] : []),
          ],
        },
      });
      removedCount += obsoleteRemoved.count;

      if (result.usedMock) {
        const liveRemoved = await prisma.review.deleteMany({
          where: {
            source: "amazon",
            productUrl,
            NOT: { OR: mockIdFilters },
          },
        });
        removedCount += liveRemoved.count;
      } else {
        const mockRemoved = await prisma.review.deleteMany({
          where: {
            source: "amazon",
            productUrl,
            OR: mockIdFilters,
          },
        });
        removedCount += mockRemoved.count;
      }

      const staleMockRemoved = await prisma.review.deleteMany({
        where: {
          source: "amazon",
          productUrl,
          externalId: { startsWith: "mock-" },
          NOT: { externalId: { in: activeExternalIds } },
        },
      });
      removedCount += staleMockRemoved.count;

      if (removedCount > 0) {
        warnings.push(
          `Removed ${removedCount} stale review(s) for ${productUrl}`,
        );
      }

      for (const review of result.reviews) {
        const existing = await prisma.review.findUnique({
          where: {
            source_externalId: {
              source: review.source,
              externalId: review.externalId,
            },
          },
          select: { id: true },
        });

        await prisma.review.upsert({
          where: {
            source_externalId: {
              source: review.source,
              externalId: review.externalId,
            },
          },
          create: {
            externalId: review.externalId,
            source: review.source,
            productAsin: review.productAsin,
            productUrl: review.productUrl,
            rating: review.rating,
            title: review.title,
            body: review.body,
            author: review.author,
            reviewDate: review.reviewDate,
          },
          update: {
            rating: review.rating,
            title: review.title,
            body: review.body,
            author: review.author,
            reviewDate: review.reviewDate,
            fetchedAt: new Date(),
          },
        });

        if (!existing) {
          newCount += 1;
        }
      }
    }

    const status: SyncSummary["status"] =
      fetchedCount === 0 ? "failed" : warnings.length > 0 ? "partial" : "success";

    const message =
      fetchedCount === 0
        ? "Sync completed with no reviews fetched"
        : `Synced ${fetchedCount} reviews (${newCount} new)`;

    await prisma.syncLog.update({
      where: { id: syncLog.id },
      data: {
        status,
        message,
        fetchedCount,
        newCount,
        completedAt: new Date(),
      },
    });

    return { status, fetchedCount, newCount, warnings, usedMock, message };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Sync failed";
    await prisma.syncLog.update({
      where: { id: syncLog.id },
      data: {
        status: "failed",
        message,
        fetchedCount,
        newCount,
        completedAt: new Date(),
      },
    });
    throw error;
  }
}

export async function getLatestReviews(limit = 20) {
  return prisma.review.findMany({
    orderBy: { reviewDate: "desc" },
    take: limit,
  });
}
