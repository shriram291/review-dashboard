/**
 * Parse the reviews out of an Amazon product page.
 *
 * Pure function: HTML in, structured reviews out. No network, no DB — which is
 * what makes it unit-testable against a saved fixture.
 *
 * Selectors were verified against the live markup. Two things most scraper code
 * (and most LLM output) gets wrong here:
 *   - the hooks are `reviewTitle` / `reviewText`, NOT `review-title` /
 *     `review-body`, which do not exist on this page at all;
 *   - verified-purchase is `avp-badge` scoped INSIDE each review node. The page
 *     carries extra `avp-badge` elements outside the review list, so a global
 *     match over-reports. cheerio scoping to each node avoids that.
 */
import * as cheerio from "cheerio";
import { SOURCE } from "./products";
import { parseReviewDate, parseReviewCountry } from "./parse-date";

export interface ParsedReview {
  externalId: string;
  rating: number | null;
  title: string | null;
  body: string | null;
  author: string | null;
  country: string | null;
  reviewedAt: Date | null;
  rawDate: string | null;
  verifiedPurchase: boolean;
  reviewUrl: string | null;
  source: string;
}

export interface ParseResult {
  reviews: ParsedReview[];
  /** Reviews dropped for having no usable content, with the reason. */
  warnings: string[];
}

/**
 * Accessibility / toggle-control text injected inside reviewText by Amazon;
 * never part of the actual review. The teaser strings are screen-reader hints
 * on the expand/collapse control.
 */
const UI_NOISE = [
  "Brief content visible, double tap to read full content.",
  "Full content visible, double tap to read brief content.",
  "Read moreRead less",
  "Read more",
  "Read less",
];

const clean = (s: string | undefined | null): string | null => {
  if (!s) return null;
  const out = s.replace(/\s+/g, " ").trim();
  return out.length ? out : null;
};

const stripUiNoise = (s: string | null): string | null => {
  if (!s) return null;
  let out = s;
  for (const noise of UI_NOISE) out = out.split(noise).join(" ");
  return clean(out);
};

export function parseReviews(html: string): ParseResult {
  const $ = cheerio.load(html);
  const reviews: ParsedReview[] = [];
  const warnings: string[] = [];
  const seen = new Set<string>();

  $('[data-hook="review"]').each((_, el) => {
    const $el = $(el);
    const externalId = $el.attr("id")?.trim() || null;

    // The same review can appear in more than one section of the page; dedup
    // within a single parse by id.
    if (externalId && seen.has(externalId)) return;

    const author = clean($el.find(".a-profile-name").first().text());
    const title = clean($el.find('[data-hook="reviewTitle"]').first().text());

    // cheerio scopes .text() to the element's descendants, so the helpful-vote
    // footer (a sibling) is naturally excluded. Only the Read more/less toggle
    // text lives inside, so that is all we strip.
    const body = stripUiNoise($el.find('[data-hook="reviewText"]').first().text());

    const rawDate = clean($el.find('[data-hook="review-date"]').first().text());

    // Rating is in visually-hidden alt text: "5 out of 5 stars".
    const ratingAlt = clean(
      $el.find('[data-hook="review-star-rating"] .a-icon-alt').first().text()
    );
    const ratingMatch = ratingAlt?.match(/([\d.]+)\s+out of/);
    const rating = ratingMatch ? Math.round(Number(ratingMatch[1])) : null;

    // Scoped to THIS review node — see file header.
    const verifiedPurchase = $el.find('[data-hook="avp-badge"]').length > 0;

    // Per-review permalink, from the title anchor.
    const href = $el.find('[data-hook="reviewTitle"]').closest("a").attr("href")
      ?? $el.find('a[href*="/customer-reviews/"]').first().attr("href");
    const reviewUrl = href
      ? new URL(href, "https://www.amazon.in").toString()
      : null;

    // Field-level tolerance: one missing field degrades that field only. Drop a
    // row only when there is nothing usable in it at all, and record why.
    if (!externalId || (!title && !body)) {
      warnings.push(`dropped review (id=${externalId ?? "none"}) — no usable content`);
      return;
    }

    if (externalId) seen.add(externalId);

    reviews.push({
      externalId,
      rating,
      title,
      body,
      author,
      country: parseReviewCountry(rawDate),
      reviewedAt: parseReviewDate(rawDate),
      rawDate,
      verifiedPurchase,
      reviewUrl,
      source: SOURCE,
    });
  });

  return { reviews, warnings };
}
