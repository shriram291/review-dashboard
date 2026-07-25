import { describe, it, expect } from "vitest";
import { parseReviewDate, parseReviewCountry } from "./parse-date";

describe("parseReviewDate", () => {
  it("parses a standard India by-line to UTC midnight", () => {
    const d = parseReviewDate("Reviewed in India on 5 June 2021");
    expect(d?.toISOString()).toBe("2021-06-05T00:00:00.000Z");
  });

  it("parses a two-digit day", () => {
    const d = parseReviewDate("Reviewed in the United States on 17 April 2024");
    expect(d?.toISOString()).toBe("2024-04-17T00:00:00.000Z");
  });

  it("is case-insensitive on the month name", () => {
    expect(parseReviewDate("Reviewed in India on 1 december 2025")?.toISOString())
      .toBe("2025-12-01T00:00:00.000Z");
  });

  it("returns null for null / empty input", () => {
    expect(parseReviewDate(null)).toBeNull();
    expect(parseReviewDate("")).toBeNull();
  });

  it("returns null when there is no parseable date", () => {
    expect(parseReviewDate("Reviewed in India")).toBeNull();
    expect(parseReviewDate("some unrelated text")).toBeNull();
  });

  it("returns null for an unknown (e.g. non-English) month", () => {
    expect(parseReviewDate("Reviewed in Italy on 10 dicembre 2024")).toBeNull();
  });
});

describe("parseReviewCountry", () => {
  it("extracts a simple country", () => {
    expect(parseReviewCountry("Reviewed in India on 5 June 2021")).toBe("India");
  });

  it('strips a leading "the"', () => {
    expect(parseReviewCountry("Reviewed in the United States on 17 April 2024"))
      .toBe("United States");
  });

  it("handles multi-word countries", () => {
    expect(parseReviewCountry("Reviewed in Saudi Arabia on 3 May 2023"))
      .toBe("Saudi Arabia");
  });

  it("returns null when the shape does not match", () => {
    expect(parseReviewCountry("garbage")).toBeNull();
    expect(parseReviewCountry(null)).toBeNull();
  });
});
