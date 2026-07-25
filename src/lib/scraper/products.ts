/**
 * The catalog of products we track. Single source of truth for the ASINs, used
 * by both the scraper and the ingest pipeline. Adding a product is a one-line
 * change here.
 */

export const SOURCE = "amazon.in" as const;

export interface ProductSeed {
  asin: string;
  title: string;
}

export const PRODUCTS: ProductSeed[] = [
  { asin: "B07RQW6SD5", title: "KardiaMobile 6L ECG Monitor" },
  { asin: "B01A4W8AUK", title: "AliveCor Mobile ECG Device" },
  { asin: "B09TQ3ZN8V", title: "KardiaMobile Card" },
];

/** Canonical product-page URL for an ASIN on amazon.in. */
export function productUrl(asin: string): string {
  return `https://www.amazon.in/dp/${asin}`;
}
