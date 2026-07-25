/**
 * Obtain a product page's HTML, from either the live source or a saved fixture.
 *
 * `mode` is passed in rather than read from env here, so this stays pure and
 * testable and works in any runtime. The caller maps SCRAPE_MODE -> mode.
 *
 *   live    — fetch over the network (resilient fetch layer)
 *   fixture — read fixtures/amazon/{asin}.html; lets the app run with no network
 *             or when the source blocks the reviewer's IP
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { fetchProductPage } from "./fetch-page";

export type ScrapeMode = "live" | "fixture";

export interface LoadResult {
  html: string;
  /** Where the HTML came from, for the ingest report. */
  via: ScrapeMode;
}

export async function loadProductHtml(asin: string, mode: ScrapeMode): Promise<LoadResult> {
  if (mode === "fixture") {
    const file = join(process.cwd(), "fixtures", "amazon", `${asin}.html`);
    const html = await readFile(file, "utf8");
    return { html, via: "fixture" };
  }

  const { html } = await fetchProductPage(asin);
  return { html, via: "live" };
}
