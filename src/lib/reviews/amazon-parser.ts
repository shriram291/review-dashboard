import * as cheerio from "cheerio";
import type { RawReview } from "./types";

function clampRating(value: number): number {
  return Math.min(5, Math.max(1, Math.round(value)));
}

export function parseReviewDate(raw: string): Date {
  const cleaned = raw.replace(/Reviewed in .* on /i, "").trim();
  const parsed = new Date(cleaned);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed;
  }
  return new Date();
}

export function ratingFromText(ratingText: string): number {
  const ratingMatch = ratingText.match(/([\d.]+)/);
  return ratingMatch ? clampRating(Number(ratingMatch[1])) : 0;
}

export function cleanReviewBody(raw: string): string {
  return raw
    .replace(/Brief content visible, double tap to read full content\./gi, "")
    .replace(/Full content visible, double tap to read brief content\./gi, "")
    .replace(/Read moreRead less/gi, "")
    .trim();
}

export function parseReviewsFromHtml(
  html: string,
  productUrl: string,
  productAsin: string,
): RawReview[] {
  const $ = cheerio.load(html);
  const reviews: RawReview[] = [];

  $('[data-hook="review"]').each((_, element) => {
    const block = $(element);
    const reviewId = block.attr("id") ?? "";
    const ratingText =
      block.find('[data-hook="review-star-rating"]').text() ||
      block.find('[data-hook="cmps-review-star-rating"]').text();
    const ratingMatch = ratingText.match(/([\d.]+)/);
    const rating = ratingMatch ? clampRating(Number(ratingMatch[1])) : 0;

    const title =
      block.find('[data-hook="reviewTitle"]').text().trim() ||
      block.find('[data-hook="review-title"]').text().trim() ||
      null;
    const body = cleanReviewBody(
      block.find('[data-hook="reviewRichContentContainer"]').text().trim() ||
        block.find('[data-hook="reviewText"]').text().trim() ||
        block.find('[data-hook="review-body"] span').first().text().trim(),
    );
    const author =
      block.find(".a-profile-name").first().text().trim() || "Anonymous";
    const dateText = block.find('[data-hook="review-date"]').text().trim();

    if (!body || rating < 1) {
      return;
    }

    reviews.push({
      externalId: reviewId || `${productAsin}-${author}-${dateText}`.slice(0, 120),
      source: "amazon",
      productAsin,
      productUrl,
      rating,
      title,
      body,
      author,
      reviewDate: parseReviewDate(dateText),
    });
  });

  return reviews;
}

export function isAmazonBlockedHtml(html: string): boolean {
  return /Robot Check|captcha|api-services-support@amazon\.com/i.test(html);
}

export function isAmazonBlockedPage(
  pageUrl: string,
  pageTitle: string,
  html: string,
): boolean {
  if (/amazon\.(in|com)\/ap\/signin/i.test(pageUrl)) {
    return true;
  }
  if (/^Amazon Sign-In$/i.test(pageTitle.trim())) {
    return true;
  }
  return isAmazonBlockedHtml(html);
}
