import { chromium, type Page } from "playwright";
import { resolveAsinFromUrl } from "./mock-data";
import {
  cleanReviewBody,
  isAmazonBlockedPage,
  parseReviewDate,
  ratingFromText,
} from "./amazon-parser";
import type { RawReview } from "./types";

const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

interface DomReview {
  id: string;
  ratingText: string;
  title: string | null;
  body: string;
  author: string;
  dateText: string;
}

async function dismissCookieBanner(page: Page) {
  const selectors = [
    "#sp-cc-accept",
    'input[data-action-type="ACCEPT_COOKIES"]',
    'button:has-text("Accept")',
  ];

  for (const selector of selectors) {
    try {
      const button = page.locator(selector).first();
      if (await button.isVisible({ timeout: 1500 })) {
        await button.click({ timeout: 2000 });
        return;
      }
    } catch {
      // Try next selector.
    }
  }
}

async function extractReviewsFromPage(page: Page): Promise<DomReview[]> {
  return page.$$eval('[data-hook="review"]', (nodes) =>
    nodes.map((node) => {
      const ratingText =
        node.querySelector('[data-hook="review-star-rating"]')?.textContent ??
        node.querySelector('[data-hook="cmps-review-star-rating"]')?.textContent ??
        "";

      const title =
        node.querySelector('[data-hook="reviewTitle"]')?.textContent?.trim() ??
        node.querySelector('[data-hook="review-title"]')?.textContent?.trim() ??
        null;

      const rawBody =
        node.querySelector('[data-hook="reviewRichContentContainer"]')
          ?.textContent ??
        node.querySelector('[data-hook="reviewText"]')?.textContent ??
        node.querySelector('[data-hook="review-body"] span')?.textContent ??
        node.querySelector('[data-hook="review-body"]')?.textContent ??
        "";

      const body = rawBody.trim();

      const author =
        node.querySelector(".a-profile-name")?.textContent?.trim() ?? "Anonymous";

      const dateText =
        node.querySelector('[data-hook="review-date"]')?.textContent?.trim() ?? "";

      return {
        id: node.id,
        ratingText,
        title,
        body,
        author,
        dateText,
      };
    }),
  );
}

function mapDomReviews(
  domReviews: DomReview[],
  productUrl: string,
  asin: string,
  limit: number,
): RawReview[] {
  const reviews: RawReview[] = [];

  for (const item of domReviews) {
    const body = cleanReviewBody(item.body);
    const rating = ratingFromText(item.ratingText);
    if (!item.body || rating < 1) {
      continue;
    }

    reviews.push({
      externalId:
        item.id || `${asin}-${item.author}-${item.dateText}`.slice(0, 120),
      source: "amazon",
      productAsin: asin,
      productUrl,
      rating,
      title: item.title,
      body: item.body,
      author: item.author,
      reviewDate: parseReviewDate(item.dateText),
    });

    if (reviews.length >= limit) {
      break;
    }
  }

  return reviews;
}

export async function fetchLiveReviewsWithPlaywright(
  productUrl: string,
  limit: number,
): Promise<{ reviews: RawReview[]; warning?: string }> {
  let browser: Awaited<ReturnType<typeof chromium.launch>> | null = null;

  try {
    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
      userAgent: USER_AGENT,
      locale: "en-IN",
      viewport: { width: 1365, height: 900 },
    });
    const page = await context.newPage();

    // Resolve ASIN from the short link redirect.
    await page.goto(productUrl, {
      waitUntil: "domcontentloaded",
      timeout: 45_000,
    });

    const asin =
      resolveAsinFromUrl(page.url()) ?? resolveAsinFromUrl(productUrl);

    if (!asin) {
      return {
        reviews: [],
        warning: `Could not resolve ASIN for ${productUrl}`,
      };
    }

    // Product page exposes top reviews without the sign-in wall on /product-reviews/.
    const productPageUrl = `https://www.amazon.in/dp/${asin}`;
    await page.goto(productPageUrl, {
      waitUntil: "domcontentloaded",
      timeout: 45_000,
    });

    await dismissCookieBanner(page);

    await page
      .locator("#customer-reviews_feature_div, #reviewsMedley")
      .first()
      .scrollIntoViewIfNeeded()
      .catch(() => {});

    try {
      await page.waitForSelector('[data-hook="review"]', { timeout: 20_000 });
    } catch {
      // Reviews may still load after scroll.
    }

    const pageUrl = page.url();
    const pageTitle = await page.title();
    const html = await page.content();

    if (isAmazonBlockedPage(pageUrl, pageTitle, html)) {
      return {
        reviews: [],
        warning: `Amazon blocked Playwright access for ${asin} (sign-in/captcha)`,
      };
    }

    const domReviews = await extractReviewsFromPage(page);
    const reviews = mapDomReviews(domReviews, productUrl, asin, limit);

    if (reviews.length === 0) {
      return {
        reviews: [],
        warning: `Playwright found ${domReviews.length} review block(s) but could not parse any for ${asin}`,
      };
    }

    return { reviews };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Playwright fetch failed";
    return {
      reviews: [],
      warning: `Playwright fetch failed for ${productUrl}: ${message}`,
    };
  } finally {
    await browser?.close();
  }
}
