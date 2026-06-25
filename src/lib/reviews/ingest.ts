import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { fetchAmazonReviews } from "./amazon";
import { normalizeReview } from "./normalize";
import { PRODUCT_SOURCES } from "./sources";

export type IngestionSummary = {
  sourceUrl: string;
  sourceName: string;
  fetchedCount: number;
  insertedCount: number;
  duplicateCount: number;
  usedFallback: boolean;
  status: "success" | "partial" | "failed";
  error?: string;
};

async function storeSourceReviews(sourceConfig: (typeof PRODUCT_SOURCES)[number]) {
  const productSource = await prisma.productSource.upsert({
    where: { url: sourceConfig.url },
    update: {
      name: sourceConfig.name,
      source: sourceConfig.source,
    },
    create: {
      name: sourceConfig.name,
      source: sourceConfig.source,
      url: sourceConfig.url,
    },
  });

  const run = await prisma.ingestionRun.create({
    data: {
      productSourceId: productSource.id,
      source: sourceConfig.source,
      status: "running",
    },
  });

  const result = await fetchAmazonReviews(sourceConfig);
  const normalizedReviews = result.reviews
    .map(normalizeReview)
    .filter((review) => review.body.length > 0);

  let insertedCount = 0;
  let duplicateCount = 0;

  for (const review of normalizedReviews) {
    try {
      await prisma.review.create({
        data: {
          productSourceId: productSource.id,
          source: review.source,
          sourceUrl: review.sourceUrl,
          productUrl: review.productUrl,
          externalId: review.externalId,
          dedupeKey: review.dedupeKey,
          rating: review.rating,
          title: review.title,
          body: review.body,
          author: review.author,
          reviewDate: review.reviewDate,
        },
      });
      insertedCount += 1;
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        duplicateCount += 1;
        continue;
      }

      throw error;
    }
  }

  const status = result.error ? "partial" : "success";

  await prisma.$transaction([
    prisma.productSource.update({
      where: { id: productSource.id },
      data: { lastFetchedAt: new Date() },
    }),
    prisma.ingestionRun.update({
      where: { id: run.id },
      data: {
        status,
        fetchedCount: normalizedReviews.length,
        insertedCount,
        duplicateCount,
        errorMessage: result.error,
        finishedAt: new Date(),
      },
    }),
  ]);

  return {
    sourceUrl: sourceConfig.url,
    sourceName: sourceConfig.name,
    fetchedCount: normalizedReviews.length,
    insertedCount,
    duplicateCount,
    usedFallback: result.usedFallback,
    status,
    error: result.error,
  } satisfies IngestionSummary;
}

export async function refreshReviews() {
  const summaries: IngestionSummary[] = [];

  for (const source of PRODUCT_SOURCES) {
    try {
      summaries.push(await storeSourceReviews(source));
    } catch (error) {
      const productSource = await prisma.productSource.findUnique({
        where: { url: source.url },
      });

      if (productSource) {
        await prisma.ingestionRun.create({
          data: {
            productSourceId: productSource.id,
            source: source.source,
            status: "failed",
            errorMessage:
              error instanceof Error ? error.message : "Unknown ingestion error",
            finishedAt: new Date(),
          },
        });
      }

      summaries.push({
        sourceUrl: source.url,
        sourceName: source.name,
        fetchedCount: 0,
        insertedCount: 0,
        duplicateCount: 0,
        usedFallback: false,
        status: "failed",
        error: error instanceof Error ? error.message : "Unknown ingestion error",
      });
    }
  }

  return {
    summaries,
    totals: summaries.reduce(
      (acc, summary) => ({
        fetchedCount: acc.fetchedCount + summary.fetchedCount,
        insertedCount: acc.insertedCount + summary.insertedCount,
        duplicateCount: acc.duplicateCount + summary.duplicateCount,
        failedCount: acc.failedCount + (summary.status === "failed" ? 1 : 0),
        fallbackCount: acc.fallbackCount + (summary.usedFallback ? 1 : 0),
      }),
      {
        fetchedCount: 0,
        insertedCount: 0,
        duplicateCount: 0,
        failedCount: 0,
        fallbackCount: 0,
      },
    ),
  };
}
