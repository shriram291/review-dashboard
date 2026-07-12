export const PRODUCT_URLS = [
  "https://amzn.in/d/07vKnqI2",
  "https://amzn.in/d/01qnlA6F",
  "https://amzn.in/d/03eooMZA",
] as const;

export type ReviewSource = "amazon";

export interface RawReview {
  externalId: string;
  source: ReviewSource;
  productAsin: string;
  productUrl: string;
  rating: number;
  title: string | null;
  body: string;
  author: string;
  reviewDate: Date;
}

export interface FetchResult {
  reviews: RawReview[];
  warnings: string[];
  usedMock: boolean;
}
