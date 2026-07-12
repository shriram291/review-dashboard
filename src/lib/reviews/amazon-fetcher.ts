import { getMockReviews, resolveAsinFromUrl } from "./mock-data";
import {
  isAmazonBlockedHtml,
  parseReviewsFromHtml,
} from "./amazon-parser";
import { fetchLiveReviewsWithPlaywright } from "./amazon-playwright-fetcher";
import type { FetchResult, RawReview } from "./types";

const AMAZON_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
  "Accept-Language": "en-US,en;q=0.9",
  Accept: "text/html,application/xhtml+xml",
};

async function resolveRedirectUrl(productUrl: string): Promise<string> {
  const response = await fetch(productUrl, {
    method: "GET",
    redirect: "follow",
    headers: AMAZON_HEADERS,
    signal: AbortSignal.timeout(15_000),
  });

  return response.url;
}

async function fetchLiveReviewsWithFetch(
  productUrl: string,
  limit: number,
): Promise<{ reviews: RawReview[]; warning?: string }> {
  const resolvedUrl = await resolveRedirectUrl(productUrl);
  const asin =
    resolveAsinFromUrl(resolvedUrl) ?? resolveAsinFromUrl(productUrl);

  if (!asin) {
    return {
      reviews: [],
      warning: `Could not resolve ASIN for ${productUrl}`,
    };
  }

  const productPageUrl = `https://www.amazon.in/dp/${asin}`;
  const response = await fetch(productPageUrl, {
    headers: AMAZON_HEADERS,
    signal: AbortSignal.timeout(20_000),
  });

  if (!response.ok) {
    return {
      reviews: [],
      warning: `Amazon returned HTTP ${response.status} for ${asin}`,
    };
  }

  const html = await response.text();
  if (isAmazonBlockedHtml(html)) {
    return {
      reviews: [],
      warning: `Amazon blocked HTTP fetch for ${asin} (captcha/robot check)`,
    };
  }

  const reviews = parseReviewsFromHtml(html, productUrl, asin).slice(0, limit);
  if (reviews.length === 0) {
    return {
      reviews: [],
      warning: `No reviews parsed from Amazon HTML for ${asin}`,
    };
  }

  return { reviews };
}

function usePlaywrightForLiveFetch(): boolean {
  return process.env.USE_PLAYWRIGHT !== "false";
}

async function fetchLiveReviews(
  productUrl: string,
  limit: number,
): Promise<{ reviews: RawReview[]; warnings: string[] }> {
  const warnings: string[] = [];

  if (usePlaywrightForLiveFetch()) {
    const playwrightResult = await fetchLiveReviewsWithPlaywright(
      productUrl,
      limit,
    );
    if (playwrightResult.warning) {
      warnings.push(playwrightResult.warning);
    }
    if (playwrightResult.reviews.length > 0) {
      warnings.unshift(`Fetched ${playwrightResult.reviews.length} review(s) via Playwright`);
      return { reviews: playwrightResult.reviews, warnings };
    }
    warnings.push("Playwright fetch returned no reviews, trying HTTP fetch");
  }

  const fetchResult = await fetchLiveReviewsWithFetch(productUrl, limit);
  if (fetchResult.warning) {
    warnings.push(fetchResult.warning);
  }

  return { reviews: fetchResult.reviews, warnings };
}

export async function fetchProductReviews(
  productUrl: string,
  limit: number,
): Promise<FetchResult> {
  const useMock = process.env.USE_MOCK_REVIEWS !== "false";
  const warnings: string[] = [];

  if (useMock) {
    const reviews = getMockReviews(productUrl).slice(0, limit);
    if (reviews.length === 0) {
      warnings.push(`No mock reviews configured for ${productUrl}`);
    }
    return { reviews, warnings, usedMock: true };
  }

  try {
    const { reviews, warnings: liveWarnings } = await fetchLiveReviews(
      productUrl,
      limit,
    );
    warnings.push(...liveWarnings);

    if (reviews.length > 0) {
      return { reviews, warnings, usedMock: false };
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown fetch error";
    warnings.push(`Live fetch failed for ${productUrl}: ${message}`);
  }

  const fallback = getMockReviews(productUrl).slice(0, limit);
  warnings.push(`Falling back to mock reviews for ${productUrl}`);
  return { reviews: fallback, warnings, usedMock: true };
}
