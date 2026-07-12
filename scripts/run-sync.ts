import { getLatestReviews, syncReviews } from "../src/lib/reviews/sync-service";

async function main() {
  const summary = await syncReviews();
  console.log(JSON.stringify(summary, null, 2));

  const reviews = await getLatestReviews(20);
  const keys = reviews.map((r) => `${r.title}|${r.author}`);
  console.log(`count: ${reviews.length}, unique: ${new Set(keys).size}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
