import { chromium } from "playwright";

export interface Review {
  productUrl: string;
  source: string;
  author: string;
  rating: number;
  title: string;
  body: string;
  reviewDate: Date;
}

function parseAmazonDate(dateText: string): Date {
  const match = dateText.match(/on (.*)$/);

  if (!match) {
    return new Date();
  }

  const date = new Date(match[1]);
  return isNaN(date.getTime()) ? new Date() : date;
}

export async function scrapeAmazon(): Promise<Review[]> {
  const context = await chromium.launchPersistentContext("./amazon-profile", {
    headless: false,
    viewport: {
      width: 1440,
      height: 900,
    },
    locale: "en-IN",
    timezoneId: "Asia/Kolkata",
    userAgent:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36",
    args: ["--disable-blink-features=AutomationControlled"],
  });

  const page =
    context.pages().length > 0
      ? context.pages()[0]
      : await context.newPage();

  const asin = "B07RQW6SD5";
  const productUrl = `https://www.amazon.in/dp/${asin}`;

  await page.goto(
    `https://www.amazon.in/product-reviews/${asin}`,
    {
      waitUntil: "domcontentloaded",
      timeout: 60000,
    }
  );

  await page.waitForSelector('[data-hook="review"]', {
    timeout: 30000,
  });

  console.log("Loading first 100 reviews...");

  const TARGET_REVIEWS = 100;
  const REVIEWS_PER_CLICK = 10;
  const clicksNeeded = TARGET_REVIEWS / REVIEWS_PER_CLICK - 1;

  for (let i = 0; i < clicksNeeded; i++) {
    const showMore = page.locator('[data-hook="show-more-button"]');

    if ((await showMore.count()) === 0) {
      console.log("No more reviews available.");
      break;
    }

    const before = await page.locator('[data-hook="review"]').count();

    console.log(`Loading batch ${i + 1}/${clicksNeeded}...`);

    await showMore.first().click();

    try {
      await page.waitForFunction(
        (previousCount) =>
          document.querySelectorAll('[data-hook="review"]').length >
          previousCount,
        before,
        { timeout: 30000 }
      );
    } catch {
      console.log("No new reviews were loaded.");
      break;
    }

    const currentCount = await page
      .locator('[data-hook="review"]')
      .count();

    console.log(`Loaded ${currentCount} reviews`);

    await page.waitForTimeout(1000);
  }

  const reviews = await page.$$eval(
    '[data-hook="review"]',
    (nodes, productUrl) =>
      nodes.map((node) => {
        const getText = (selector: string) =>
          node.querySelector(selector)?.textContent?.trim() ?? "";

        const ratingText =
          getText('[data-hook="review-star-rating"] span') ||
          getText('[data-hook="cmps-review-star-rating"] span');

        return {
          productUrl,
          source: "Amazon",
          author: getText(".a-profile-name"),
          title: getText('[data-hook="review-title"]'),
          body:
            node.querySelector('[data-hook="review-body"] span')
              ?.textContent?.trim() ?? "",
          rating: parseFloat(ratingText) || 0,
          reviewDateText: getText('[data-hook="review-date"]'),
        };
      }),
    productUrl
  );

  const uniqueReviews: Review[] = [];
  const seen = new Set<string>();

  for (const review of reviews) {
    const key =
      review.author.trim() +
      review.title.trim() +
      review.body.trim();

    if (!seen.has(key)) {
      seen.add(key);

      uniqueReviews.push({
        productUrl: review.productUrl,
        source: review.source,
        author: review.author,
        title: review.title,
        body: review.body,
        rating: review.rating,
        reviewDate: parseAmazonDate(review.reviewDateText),
      });
    }
  }

  console.log(`Collected ${uniqueReviews.length} unique reviews`);

  await context.close();

  return uniqueReviews;
}