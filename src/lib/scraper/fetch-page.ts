/**
 * Resilient fetch of an Amazon product page.
 *
 * Everything here was validated against the live source in a standalone spike
 * before being ported. The two non-obvious findings it encodes:
 *
 *   1. The FULL browser header set is required, not just a User-Agent. Sending
 *      UA alone (or UA + Accept-Language) returns a CAPTCHA page. Notably
 *      `Accept-Encoding` must include `br` — undici defaults to "gzip, deflate",
 *      which no real Chrome would send.
 *   2. Bot-walls are served with HTTP *200*. So success is validated on the
 *      response CONTENT, not on `res.ok`.
 */
import { productUrl } from "./products";
import { BotWallError, FetchError, HttpError, isScraperError } from "./errors";

const TIMEOUT_MS = 20_000;
const MAX_ATTEMPTS = 3;
const POLITENESS_DELAY_MS = 1_500;
/** A real product page is ~1.7 MB. A few KB means a block/error page. */
const MIN_PLAUSIBLE_BYTES = 50_000;

const BROWSER_HEADERS: Record<string, string> = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
    "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  Accept:
    "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif," +
    "image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7",
  "Accept-Language": "en-IN,en-GB;q=0.9,en;q=0.8",
  "Accept-Encoding": "gzip, deflate, br",
  "Upgrade-Insecure-Requests": "1",
  "Sec-Fetch-Dest": "document",
  "Sec-Fetch-Mode": "navigate",
  "Sec-Fetch-Site": "none",
  "Sec-Fetch-User": "?1",
  "sec-ch-ua": '"Google Chrome";v="131", "Chromium";v="131", "Not_A Brand";v="24"',
  "sec-ch-ua-mobile": "?0",
  "sec-ch-ua-platform": '"Windows"',
  "Cache-Control": "max-age=0",
  Connection: "keep-alive",
};

export interface FetchPageResult {
  html: string;
  url: string;
  /** How many attempts it took (1 = first try). */
  attempts: number;
  /** Wall-clock time for the successful fetch. */
  elapsedMs: number;
}

export const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

/** Politeness pause between product fetches, so we don't hammer the origin. */
export const politenessDelay = (): Promise<void> => sleep(POLITENESS_DELAY_MS);

const isBotWall = (html: string): boolean =>
  /api-services-support@amazon|Enter the characters you see below/i.test(html);

/**
 * Fetch a single product page, with retry + exponential backoff + jitter on
 * transient failures. Throws a typed ScraperError on give-up so the caller can
 * distinguish a bot-wall from a timeout.
 */
export async function fetchProductPage(asin: string): Promise<FetchPageResult> {
  const url = productUrl(asin);
  const startedAt = Date.now();

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const res = await fetch(url, {
        headers: BROWSER_HEADERS,
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });

      // 429 and 5xx are transient; other non-2xx will not fix themselves.
      if (res.status === 429 || res.status >= 500) {
        throw new HttpError(res.status, true);
      }
      if (!res.ok) {
        throw new HttpError(res.status, false);
      }

      const html = await res.text();

      // The critical check: a bot-wall is HTTP 200 with a tiny body. Validate
      // the content, not just the status. Not retryable.
      if (isBotWall(html)) {
        throw new BotWallError(`bot-wall served (HTTP 200, ${html.length} bytes)`);
      }
      if (html.length < MIN_PLAUSIBLE_BYTES) {
        throw new FetchError(`implausibly small body (${html.length} bytes)`);
      }

      return { html, url, attempts: attempt, elapsedMs: Date.now() - startedAt };
    } catch (err) {
      const scraperErr = normalizeError(err, asin);

      // Give up immediately on non-retryable errors, or after the last attempt.
      if (!scraperErr.retryable || attempt === MAX_ATTEMPTS) {
        throw scraperErr;
      }

      // Exponential backoff with jitter. Jitter prevents parallel retries from
      // re-synchronising and striking the origin in lockstep.
      const backoff = 2 ** (attempt - 1) * 1000 + Math.random() * 400;
      await sleep(backoff);
    }
  }

  // Unreachable: the loop either returns or throws.
  throw new FetchError(`${asin}: exhausted retries`);
}

/** Map an unknown thrown value to a typed ScraperError. */
function normalizeError(err: unknown, asin: string) {
  // Duck-typed guard rather than instanceof, so a ScraperError still passes
  // through unwrapped even if this module was loaded as a duplicate copy.
  if (isScraperError(err)) {
    return err;
  }
  // AbortSignal.timeout throws a TimeoutError/AbortError; network issues throw
  // TypeError. Both are transient and worth another attempt.
  const message = err instanceof Error ? err.message : String(err);
  return new FetchError(`${asin}: ${message}`);
}
