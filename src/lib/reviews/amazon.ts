import { sampleReviewsForSource } from "./sample-data";
import type { ProductSourceConfig } from "./sources";
import type { FetchResult, RawReview } from "./types";

function decodeHtml(value: string) {
  return value
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractFirst(block: string, patterns: RegExp[]) {
  for (const pattern of patterns) {
    const match = block.match(pattern);
    if (match?.[1]) {
      return decodeHtml(match[1]);
    }
  }

  return undefined;
}

function parseAmazonDate(value: string | undefined) {
  if (!value) {
    return new Date();
  }

  const cleaned = value.replace(/^Reviewed in .* on /i, "").trim();
  const parsed = new Date(cleaned);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

function parseAmazonReviews(html: string, source: ProductSourceConfig): RawReview[] {
  const blocks =
    html.match(/<div[^>]+data-hook=["']review["'][\s\S]*?<\/div>\s*<\/div>/g) ??
    [];
  const reviews: RawReview[] = [];

  for (const block of blocks) {
    const externalId = extractFirst(block, [/id=["']customer_review-([^"']+)["']/]);
    const title = extractFirst(block, [
      /data-hook=["']review-title["'][^>]*>([\s\S]*?)<\/a>/,
      /data-hook=["']review-title["'][^>]*>([\s\S]*?)<\/span>/,
    ]);
    const body = extractFirst(block, [
      /data-hook=["']review-body["'][^>]*>([\s\S]*?)<\/span>/,
    ]);
    const author = extractFirst(block, [
      /class=["'][^"']*a-profile-name[^"']*["'][^>]*>([\s\S]*?)<\/span>/,
    ]);
    const ratingText = extractFirst(block, [
      /data-hook=["']review-star-rating["'][^>]*>([\s\S]*?)<\/i>/,
      /class=["'][^"']*review-rating[^"']*["'][^>]*>([\s\S]*?)<\/i>/,
    ]);
    const dateText = extractFirst(block, [
      /data-hook=["']review-date["'][^>]*>([\s\S]*?)<\/span>/,
    ]);
    const rating = Number.parseFloat(ratingText ?? "");

    if (!body || Number.isNaN(rating)) {
      continue;
    }

    const review: RawReview = {
      source: source.source,
      sourceUrl: source.url,
      productUrl: source.url,
      rating,
      body,
      author: author ?? "Amazon reviewer",
      reviewDate: parseAmazonDate(dateText),
    };

    if (externalId) {
      review.externalId = externalId;
    }

    if (title) {
      review.title = title;
    }

    reviews.push(review);
  }

  return reviews;
}

export async function fetchAmazonReviews(
  source: ProductSourceConfig,
): Promise<FetchResult> {
  try {
    const response = await fetch(source.url, {
      headers: {
        "accept-language": "en-IN,en;q=0.9",
        "user-agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/125 Safari/537.36",
      },
      next: { revalidate: 0 },
    });

    if (!response.ok) {
      return {
        reviews: sampleReviewsForSource(source),
        usedFallback: true,
        error: `Amazon returned ${response.status}`,
      };
    }

    const html = await response.text();
    const reviews = parseAmazonReviews(html, source);

    if (reviews.length === 0) {
      return {
        reviews: sampleReviewsForSource(source),
        usedFallback: true,
        error: "No parseable review blocks found in upstream HTML",
      };
    }

    return { reviews, usedFallback: false };
  } catch (error) {
    return {
      reviews: sampleReviewsForSource(source),
      usedFallback: true,
      error: error instanceof Error ? error.message : "Unknown fetch error",
    };
  }
}
