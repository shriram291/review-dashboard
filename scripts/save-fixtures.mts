/**
 * Saves each product page to fixtures/amazon/{asin}.html using the real fetch
 * layer. These fixtures serve two purposes:
 *   1. deterministic input for the parser unit tests
 *   2. the offline source for SCRAPE_MODE=fixture (wired up in the ingest phase)
 *
 * Regenerate with:  npx tsx scripts/save-fixtures.mts
 */
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fetchProductPage, politenessDelay } from "../src/lib/scraper/fetch-page";
import { PRODUCTS } from "../src/lib/scraper/products";

const OUT_DIR = join(process.cwd(), "fixtures", "amazon");

await mkdir(OUT_DIR, { recursive: true });

for (const [i, product] of PRODUCTS.entries()) {
  try {
    const { html, elapsedMs, attempts } = await fetchProductPage(product.asin);
    const file = join(OUT_DIR, `${product.asin}.html`);
    await writeFile(file, html, "utf8");
    console.log(
      `✓ ${product.asin}  ${(html.length / 1024).toFixed(0)}KB  ${elapsedMs}ms  (attempt ${attempts})  -> ${file}`
    );
  } catch (err) {
    console.error(`✗ ${product.asin}: ${(err as Error).message}`);
  }
  if (i < PRODUCTS.length - 1) await politenessDelay();
}
