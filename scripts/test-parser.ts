import { readFileSync } from "fs";
import { parseReviewsFromHtml } from "../src/lib/reviews/amazon-parser";

const html = readFileSync("scripts/debug-www.amazon.in_dp_B07RQW6SD5.html", "utf8");
const reviews = parseReviewsFromHtml(
  html,
  "https://amzn.in/d/07vKnqI2",
  "B07RQW6SD5",
);

console.log(`parsed: ${reviews.length}`);
console.log(reviews.slice(0, 2));
