/**
 * Small presentation helpers. Kept framework-free and side-effect-free.
 */

/** "5 June 2021" from an ISO string or Date. Amazon gives day precision only. */
export function formatReviewDate(value: string | Date | null | undefined): string {
  if (!value) return "Unknown date";
  const d = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return "Unknown date";
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
