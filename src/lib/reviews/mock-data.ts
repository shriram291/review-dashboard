import type { RawReview } from "./types";

type MockReviewSeed = Omit<RawReview, "productAsin" | "productUrl">;

/** Synthetic reviews — clearly different from live Amazon data. */
const MOCK_BY_URL: Record<string, MockReviewSeed[]> = {
  "https://amzn.in/d/07vKnqI2": [
    {
      externalId: "mock-07vKnqI2-001",
      source: "amazon",
      rating: 5,
      title: "[MOCK] Demo: Clinician-friendly EKG export",
      body: "Synthetic review for local development. This entry simulates a happy customer who shares PDF traces with their doctor during video visits.",
      author: "Mock Reviewer Alpha",
      reviewDate: new Date("2024-03-15"),
    },
    {
      externalId: "mock-07vKnqI2-002",
      source: "amazon",
      rating: 4,
      title: "[MOCK] Demo: Quick Bluetooth pairing",
      body: "Fake review data — not from Amazon. Describes a smooth setup flow and a device that fits in a pocket-sized case.",
      author: "Test User Mumbai",
      reviewDate: new Date("2024-02-20"),
    },
    {
      externalId: "mock-07vKnqI2-003",
      source: "amazon",
      rating: 2,
      title: "[MOCK] Demo: Subscription UX complaint",
      body: "Placeholder text for dashboard testing. Pretend a user is confused about which features need a paid plan.",
      author: "Fixture Author 3",
      reviewDate: new Date("2024-01-10"),
    },
    {
      externalId: "mock-07vKnqI2-004",
      source: "amazon",
      rating: 5,
      title: "[MOCK] Demo: Travel-friendly monitor",
      body: "Sample review used when USE_MOCK_REVIEWS=true. Mentions using the device on a long-haul flight without issues.",
      author: "Dev Seed User",
      reviewDate: new Date("2023-12-05"),
    },
    {
      externalId: "mock-07vKnqI2-005",
      source: "amazon",
      rating: 3,
      title: "[MOCK] Demo: Mixed battery feedback",
      body: "Mock content only. Imagines a customer who likes the readings but wants clearer battery replacement instructions.",
      author: "QA Bot Reviewer",
      reviewDate: new Date("2023-11-18"),
    },
  ],
  "https://amzn.in/d/01qnlA6F": [
    {
      externalId: "mock-01qnlA6F-001",
      source: "amazon",
      rating: 5,
      title: "[MOCK] Demo: Original KardiaMobile fan",
      body: "Synthetic five-star review for the single-lead product URL. Useful to confirm mock mode is active in the UI.",
      author: "Mock Reviewer Beta",
      reviewDate: new Date("2024-04-01"),
    },
    {
      externalId: "mock-01qnlA6F-002",
      source: "amazon",
      rating: 4,
      title: "[MOCK] Demo: Simple for seniors",
      body: "Not a real Amazon review. Describes large buttons and an easy onboarding path for older relatives.",
      author: "Staging User 42",
      reviewDate: new Date("2024-03-22"),
    },
    {
      externalId: "mock-01qnlA6F-003",
      source: "amazon",
      rating: 1,
      title: "[MOCK] Demo: Shipping damage scenario",
      body: "Fake one-star review to test low-rating cards. Box arrived dented but the device still powered on.",
      author: "Fixture Author 9",
      reviewDate: new Date("2024-02-14"),
    },
    {
      externalId: "mock-01qnlA6F-004",
      source: "amazon",
      rating: 5,
      title: "[MOCK] Demo: Telehealth weekly logs",
      body: "Placeholder review body for development. Cardiologist asked for weekly rhythm checks and exports were easy.",
      author: "Local Test Patient",
      reviewDate: new Date("2024-01-30"),
    },
  ],
  "https://amzn.in/d/03eooMZA": [
    {
      externalId: "mock-03eooMZA-001",
      source: "amazon",
      rating: 5,
      title: "[MOCK] Demo: KardiaMobile Card praise",
      body: "Synthetic review for the Card product link. Explicitly labeled so you can distinguish it from Playwright-scraped data.",
      author: "Mock Reviewer Gamma",
      reviewDate: new Date("2024-05-12"),
    },
    {
      externalId: "mock-03eooMZA-002",
      source: "amazon",
      rating: 4,
      title: "[MOCK] Demo: Wallet-sized form factor",
      body: "Fake customer says the card form factor is thinner than expected and pairs quickly with a new iPhone.",
      author: "Demo Shopper IN",
      reviewDate: new Date("2024-04-28"),
    },
    {
      externalId: "mock-03eooMZA-003",
      source: "amazon",
      rating: 3,
      title: "[MOCK] Demo: Premium tier pricing",
      body: "Mock neutral review about optional subscription pricing — for UI testing only, not sourced from Amazon.",
      author: "Seed Data Writer",
      reviewDate: new Date("2024-03-08"),
    },
    {
      externalId: "mock-03eooMZA-004",
      source: "amazon",
      rating: 5,
      title: "[MOCK] Demo: AFib detection story",
      body: "Fictional success story used when live scraping is disabled. Helps validate sentiment mix on the dashboard.",
      author: "Fixture Author 7",
      reviewDate: new Date("2024-02-02"),
    },
    {
      externalId: "mock-03eooMZA-005",
      source: "amazon",
      rating: 2,
      title: "[MOCK] Demo: iOS pairing friction",
      body: "Sample two-star review mentioning Bluetooth retries. Clearly not real — look for the [MOCK] prefix in the title.",
      author: "CI Pipeline User",
      reviewDate: new Date("2024-01-15"),
    },
  ],
};

const URL_TO_ASIN: Record<string, string> = {
  "https://amzn.in/d/07vKnqI2": "B07RQW6SD5",
  "https://amzn.in/d/01qnlA6F": "B01A4W8AUK",
  "https://amzn.in/d/03eooMZA": "B09TQ3ZN8V",
};

/** Wrong placeholder ASINs from an earlier version — stored as duplicate rows. */
export const OBSOLETE_ASINS = ["B07XXK7X9K", "B08YYL8Y8L", "B09ZZM9Z9M"] as const;

/** Old mock ID scheme before mock-* prefix — safe to purge on sync. */
export const LEGACY_MOCK_ID_PREFIXES = [
  "amazon-07vKnqI2-",
  "amazon-01qnlA6F-",
  "amazon-03eooMZA-",
] as const;

export function isMockExternalId(externalId: string): boolean {
  return (
    externalId.startsWith("mock-") ||
    LEGACY_MOCK_ID_PREFIXES.some((prefix) => externalId.startsWith(prefix))
  );
}

export function resolveAsinFromUrl(productUrl: string): string | null {
  if (URL_TO_ASIN[productUrl]) {
    return URL_TO_ASIN[productUrl];
  }

  const asinMatch = productUrl.match(/\/(?:dp|product)\/([A-Z0-9]{10})/i);
  return asinMatch?.[1]?.toUpperCase() ?? null;
}

export function getMockReviews(productUrl: string): RawReview[] {
  const asin = resolveAsinFromUrl(productUrl);
  const seeds = MOCK_BY_URL[productUrl] ?? [];

  if (!asin || seeds.length === 0) {
    return [];
  }

  return seeds.map((seed) => ({
    ...seed,
    productAsin: asin,
    productUrl,
  }));
}
