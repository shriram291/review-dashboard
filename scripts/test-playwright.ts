import { fetchProductReviews } from "../src/lib/reviews/amazon-fetcher";

async function main() {
  const url = "https://amzn.in/d/07vKnqI2";
  const result = await fetchProductReviews(url, 5);

  console.log(JSON.stringify(result, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
