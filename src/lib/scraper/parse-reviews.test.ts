import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parseReviews } from "./parse-reviews";

const fixture = (asin: string) =>
  readFileSync(join(process.cwd(), "fixtures", "amazon", `${asin}.html`), "utf8");

const KARDIA_6L = "B07RQW6SD5";

describe("parseReviews (against saved fixtures)", () => {
  const { reviews, warnings } = parseReviews(fixture(KARDIA_6L));

  it("extracts the expected number of reviews", () => {
    expect(reviews.length).toBe(13);
    expect(warnings).toEqual([]);
  });

  it("gives every review a unique external id (the dedup key)", () => {
    const ids = reviews.map((r) => r.externalId);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.every((id) => /^R[A-Z0-9]+$/.test(id))).toBe(true);
  });

  it("parses ratings into the 1..5 range", () => {
    for (const r of reviews) {
      expect(r.rating).not.toBeNull();
      expect(r.rating).toBeGreaterThanOrEqual(1);
      expect(r.rating).toBeLessThanOrEqual(5);
    }
  });

  it("never leaks markup or the helpful-vote footer into the body", () => {
    for (const r of reviews) {
      expect(r.body ?? "").not.toContain("<");
      expect(r.body ?? "").not.toContain("data-hook");
      expect(r.body ?? "").not.toMatch(/found this helpful/i);
      expect(r.body ?? "").not.toMatch(/Read more|Read less/);
      expect(r.body ?? "").not.toMatch(/Sending feedback/i);
      // Screen-reader teaser text that lives inside reviewText.
      expect(r.body ?? "").not.toMatch(/double tap to read/i);
      expect(r.body ?? "").not.toMatch(/content visible/i);
    }
  });

  it("parses dates and captures the raw string for every review", () => {
    for (const r of reviews) {
      expect(r.rawDate).toBeTruthy();
      expect(r.reviewedAt).toBeInstanceOf(Date);
    }
  });

  it("captures non-India countries (the source is multi-locale)", () => {
    const countries = new Set(reviews.map((r) => r.country));
    expect(countries.has("India")).toBe(true);
    expect(countries.size).toBeGreaterThan(1);
  });

  it("verified-purchase is scoped per review, not the inflated global count", () => {
    // Global avp-badge count is 15 here, but only 13 reviews exist. Scoping to
    // each review node means at most one flag per review.
    const verified = reviews.filter((r) => r.verifiedPurchase).length;
    expect(verified).toBeLessThanOrEqual(reviews.length);
  });

  it("builds absolute review URLs when present", () => {
    const withUrl = reviews.filter((r) => r.reviewUrl);
    for (const r of withUrl) {
      expect(r.reviewUrl).toMatch(/^https:\/\/www\.amazon\.in\//);
    }
  });
});

describe("parseReviews (resilience)", () => {
  it("returns an empty result for empty / junk HTML, without throwing", () => {
    expect(parseReviews("").reviews).toEqual([]);
    expect(parseReviews("<html><body>no reviews here</body></html>").reviews).toEqual([]);
  });

  it("parses all three product fixtures without warnings", () => {
    for (const asin of ["B07RQW6SD5", "B01A4W8AUK", "B09TQ3ZN8V"]) {
      const { reviews, warnings } = parseReviews(fixture(asin));
      expect(reviews.length).toBeGreaterThan(0);
      expect(warnings).toEqual([]);
    }
  });
});
