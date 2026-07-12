import { db } from "../drizzle";
import { reviews } from "../drizzle/schema";

async function main() {
  console.log("🔄 Clearing all reviews from database...");
  try {
    await db.delete(reviews);
    console.log("✅ Database cleared successfully!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Failed to clear database:", error);
    process.exit(1);
  }
}

main();
