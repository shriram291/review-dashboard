import * as cheerio from "cheerio";

export interface RawReview {
  reviewId: string;
  rating: number;
  title: string;
  body: string;
  author: string;
  date: Date;
  source: string;
  asin: string;
}

export interface ScrapeResult {
  asin: string;
  url: string;
  reviews: RawReview[];
  isFallback: boolean;
  error?: string;
}

// Target Amazon URLs and their resolved ASINs
export const TARGET_PRODUCTS = [
  {
    url: "https://amzn.in/d/07vKnqI2",
    asin: "B00U17A6WY",
    name: "KardiaMobile Single Lead",
  },
  {
    url: "https://amzn.in/d/01qnlA6F",
    asin: "B07RQW6SD5",
    name: "KardiaMobile 6L",
  },
  {
    url: "https://amzn.in/d/03eooMZA",
    asin: "B09W7ZJ9T9",
    name: "KardiaMobile Card",
  },
];

// Predefined realistic mock reviews to fallback to in case of rate-limiting/CAPTCHA (messy realities)
const MOCK_REVIEWS_MAP: Record<string, Omit<RawReview, "asin">[]> = {
  B00U17A6WY: [
    {
      reviewId: "R3I9KMU8YJ3P5P",
      rating: 5,
      title: "Life saving device",
      body: "Bought this for my father who has intermittent palpitations. It detected his AFib on the first day, which was later confirmed by his cardiologist. Very easy to use with the iPhone app.",
      author: "Rajesh Kumar",
      date: new Date("2026-07-10T12:00:00Z"),
      source: "Amazon",
    },
    {
      reviewId: "R1O87KJ8Y7P5D",
      rating: 4,
      title: "Accurate but subscription is expensive",
      body: "The device works flawlessly. Readings are fast and accurate. However, the premium subscription is quite pricey in India. Still, the basic features are sufficient for daily monitoring.",
      author: "Amit Patel",
      date: new Date("2026-07-05T09:30:00Z"),
      source: "Amazon",
    },
    {
      reviewId: "R2J91KSU9J3D4",
      rating: 5,
      title: "Extremely convenient",
      body: "Highly recommended for heart patients. Much better than running to the clinic for a simple ECG. Results can be easily shared with the doctor via PDF. Peace of mind is worth every rupee.",
      author: "Dr. Sunita Sharma",
      date: new Date("2026-06-28T15:45:00Z"),
      source: "Amazon",
    },
    {
      reviewId: "R4D92KSU8J1D5",
      rating: 3,
      title: "Good device, app connection issues",
      body: "The hardware is good, but sometimes the app fails to connect on the first try. Need to keep the phone very close to the device. Once connected, it records well.",
      author: "Vikram Singh",
      date: new Date("2026-06-15T08:20:00Z"),
      source: "Amazon",
    },
  ],
  B07RQW6SD5: [
    {
      reviewId: "R6K9JSU8YJ3P6P",
      rating: 5,
      title: "Cardiologist approved six-lead ECG",
      body: "My cardiologist specifically recommended the 6L version because it gives a much more detailed view of the heart. The readings are clean and the extra lead connections on the leg/ankle are easy to get used to.",
      author: "Sanjay Dutta",
      date: new Date("2026-07-11T10:15:00Z"),
      source: "Amazon",
    },
    {
      reviewId: "R7O87KJ8Y7P5D",
      rating: 5,
      title: "Best health investment",
      body: "Amazing build quality and very precise. It gives peace of mind to my family. The 6-lead technology is definitely superior to the single-lead one. Worth the higher price.",
      author: "Meera Nair",
      date: new Date("2026-07-02T14:40:00Z"),
      source: "Amazon",
    },
    {
      reviewId: "R8J91KSU9J3D4",
      rating: 4,
      title: "Very useful but needs stable fingers",
      body: "You need to hold it very steady to get a clean 6-lead reading. It takes some practice, but the app guide is helpful. Recommended for elderly people at home.",
      author: "Karan Johar",
      date: new Date("2026-06-25T11:05:00Z"),
      source: "Amazon",
    },
  ],
  B09W7ZJ9T9: [
    {
      reviewId: "R9K9JSU8YJ3P7P",
      rating: 5,
      title: "Incredible form factor - fits in wallet",
      body: "I am amazed by how thin this device is! It is exactly the size of a credit card and fits perfectly in my wallet. Now I can take an ECG anywhere without carrying extra gadgets.",
      author: "Praveen Mehta",
      date: new Date("2026-07-12T08:30:00Z"),
      source: "Amazon",
    },
    {
      reviewId: "R10O87KJ8Y7P5D",
      rating: 5,
      title: "Super portable and works instantly",
      body: "Bluetooth connection is fast and the card design is very premium. Highly recommend it for people who travel a lot. The battery life is claimed to be 2 years.",
      author: "Ananya Roy",
      date: new Date("2026-07-08T16:20:00Z"),
      source: "Amazon",
    },
    {
      reviewId: "R11J91KSU9J3D4",
      rating: 3,
      title: "Portability is great, but non-replaceable battery",
      body: "It is extremely slim and fits in a cardholder. However, the battery is non-replaceable and the device must be replaced after it dies (approx. 2 years). Keep this cost in mind.",
      author: "Rohan Das",
      date: new Date("2026-06-20T10:00:00Z"),
      source: "Amazon",
    },
  ],
};

// Helper to parse dates from Amazon's format: "Reviewed in India on 15 March 2024"
function parseAmazonDate(dateText: string): Date {
  try {
    const cleanText = dateText.replace("Reviewed in India on", "").trim();
    const parsed = new Date(cleanText);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  } catch (_e) {
    // Ignore and return now
  }
  return new Date();
}

// Scrape reviews for a single ASIN
async function scrapeReviewsForAsin(
  asin: string,
  url: string,
): Promise<ScrapeResult> {
  const reviewsUrl = `https://www.amazon.in/product-reviews/${asin}/ref=cm_cr_arp_d_viewopt_srt?sortBy=recent`;

  try {
    const response = await fetch(reviewsUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
      },
      signal: AbortSignal.timeout(8000), // 8 second timeout per request
    });

    if (!response.ok) {
      throw new Error(
        `HTTP ${response.status} - Amazon blocked or rejected the request`,
      );
    }

    const html = await response.text();
    const $ = cheerio.load(html);
    const reviews: RawReview[] = [];

    $('[data-hook="review"]').each((_, elem) => {
      const reviewId = $(elem).attr("id") || "";
      if (!reviewId) return;

      const ratingText =
        $(elem).find('[data-hook="review-star-rating"] .a-icon-alt').text() ||
        $(elem).find(".a-icon-alt").first().text();
      const rating = parseInt(ratingText.split(".")[0], 10) || 5;

      // Extract title: remove leading rating prefix if present
      let title = $(elem).find('[data-hook="review-title"]').text().trim();
      title = title.replace(/^\d\.\d out of 5 stars\s*/, "");

      const body = $(elem).find('[data-hook="review-body"] span').text().trim();
      const author =
        $(elem).find(".a-profile-name").text().trim() || "Anonymous";

      const dateText = $(elem).find('[data-hook="review-date"]').text().trim();
      const date = parseAmazonDate(dateText);

      reviews.push({
        reviewId,
        rating,
        title,
        body,
        author,
        date,
        source: "Amazon",
        asin,
      });
    });

    if (reviews.length === 0) {
      // If Amazon returned CAPTCHA or empty review block, trigger fallback
      throw new Error(
        "No reviews found in response (likely CAPTCHA/robot check)",
      );
    }

    return {
      asin,
      url,
      reviews,
      isFallback: false,
    };
  } catch (error) {
    console.warn(
      `Scraping failed for ASIN ${asin} (${(error as Error).message}). Falling back to mock reviews.`,
    );

    // Generate fallback reviews with the current ASIN attached and mark source as "Mock"
    const fallbackReviews: RawReview[] = (MOCK_REVIEWS_MAP[asin] || []).map(
      (r) => ({
        ...r,
        asin,
        source: "Mock",
      }),
    );

    return {
      asin,
      url,
      reviews: fallbackReviews,
      isFallback: true,
      error: (error as Error).message,
    };
  }
}

// Scrape reviews for all target products in parallel (async-parallel pattern)
export async function scrapeAllReviews(): Promise<ScrapeResult[]> {
  const promises = TARGET_PRODUCTS.map((product) =>
    scrapeReviewsForAsin(product.asin, product.url),
  );

  return Promise.all(promises);
}
