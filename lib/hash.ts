import { createHash } from "crypto";
import { Review } from "./types";

export function generateReviewHash(review: Review): string {
  return createHash("sha256")
    .update(review.author + review.title + review.body)
    .digest("hex");
}