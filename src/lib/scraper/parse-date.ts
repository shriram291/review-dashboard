/**
 * Parsing for Amazon's review by-line string, e.g.
 *   "Reviewed in India on 5 June 2021"
 *   "Reviewed in the United States on 17 April 2024"
 *
 * Pure functions, no dependencies — trivially unit-testable. Amazon gives day
 * precision only, so the returned Date is at UTC midnight of that day.
 */

const MONTHS: Record<string, number> = {
  january: 0, february: 1, march: 2, april: 3, may: 4, june: 5,
  july: 6, august: 7, september: 8, october: 9, november: 10, december: 11,
};

/**
 * "Reviewed in India on 5 June 2021" -> Date (UTC midnight), or null if the
 * string does not match the expected shape.
 */
export function parseReviewDate(raw: string | null | undefined): Date | null {
  if (!raw) return null;
  const m = raw.match(/on\s+(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/);
  if (!m) return null;

  const day = Number(m[1]);
  const month = MONTHS[m[2].toLowerCase()];
  const year = Number(m[3]);
  if (month === undefined || day < 1 || day > 31) return null;

  return new Date(Date.UTC(year, month, day));
}

/**
 * "Reviewed in India on ..."            -> "India"
 * "Reviewed in the United States on ..." -> "United States"
 * Returns null if the country cannot be found.
 */
export function parseReviewCountry(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const m = raw.match(/Reviewed in (?:the )?(.+?) on /);
  return m ? m[1].trim() : null;
}
