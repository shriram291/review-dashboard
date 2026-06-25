import { createHash } from "node:crypto";
import type { NormalizedReview, RawReview } from "./types";

function compact(value: string | undefined) {
  return value?.replace(/\s+/g, " ").trim() ?? "";
}

function hash(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export function normalizeReview(review: RawReview): NormalizedReview {
  const title = compact(review.title);
  const body = compact(review.body);
  const author = compact(review.author) || "Unknown reviewer";
  const externalId = compact(review.externalId);
  const rating = Math.min(5, Math.max(1, Number(review.rating.toFixed(1))));
  const reviewDate =
    Number.isNaN(review.reviewDate.getTime()) ? new Date() : review.reviewDate;

  const stableIdentity = externalId
    ? `${review.source}:${externalId}`
    : [
        review.source,
        review.productUrl,
        author.toLowerCase(),
        rating,
        title.toLowerCase(),
        body.toLowerCase(),
        reviewDate.toISOString().slice(0, 10),
      ].join("|");

  return {
    ...review,
    title: title || undefined,
    body,
    author,
    externalId: externalId || undefined,
    rating,
    reviewDate,
    dedupeKey: hash(stableIdentity),
  };
}
