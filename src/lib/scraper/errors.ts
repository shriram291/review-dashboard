/**
 * Typed scraper errors.
 *
 * The point of distinct kinds: a bot-wall is operationally different from a
 * timeout. The ingest layer records the reason in `ingest_runs.errors`, and a
 * bot-wall must NOT be retried (backing off harder does not talk past a
 * CAPTCHA), whereas a timeout or 5xx should be.
 *
 * IMPORTANT — why we branch on `kind`, not `instanceof`:
 * under tsx on Windows, this module can be loaded under two different URL cache
 * keys, producing two distinct copies of these classes. `instanceof` compares
 * class identity and fails across that boundary (an error thrown deep in the
 * scraper is not `instanceof` the class a CLI script imported). A discriminant
 * string field is a plain property read and works regardless. Verified: this
 * exact failure showed up when testing the fetch layer via a tsx entry point.
 */

export type ScraperErrorKind = "botwall" | "http" | "fetch";

/** Base class so bundled code can still use `instanceof ScraperError`. */
export class ScraperError extends Error {
  readonly kind: ScraperErrorKind;
  /** Whether retrying the same request could plausibly succeed. */
  readonly retryable: boolean;

  constructor(message: string, kind: ScraperErrorKind, retryable: boolean) {
    super(message);
    this.name = new.target.name;
    this.kind = kind;
    this.retryable = retryable;
    // Restore the prototype chain, severed by subclassing built-in Error across
    // transpilation. Helps instanceof in the common (single-copy) case.
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/** Amazon served an anti-bot / CAPTCHA page (typically HTTP 200, tiny body). */
export class BotWallError extends ScraperError {
  constructor(message: string) {
    super(message, "botwall", false); // never retryable
  }
}

/** A non-2xx HTTP response. 429/5xx are retryable; other 4xx are not. */
export class HttpError extends ScraperError {
  readonly status: number;

  constructor(status: number, retryable: boolean) {
    super(`HTTP ${status}`, "http", retryable);
    this.status = status;
  }
}

/** Network failure, timeout, or an implausibly small body. Retryable. */
export class FetchError extends ScraperError {
  constructor(message: string) {
    super(message, "fetch", true);
  }
}

/**
 * Robust guard that works even across duplicated module instances (see note
 * above). Prefer this and `.kind` / `.retryable` over `instanceof` in code that
 * may run under tsx (CLI scripts) rather than the Next bundler.
 */
export function isScraperError(e: unknown): e is ScraperError {
  return (
    e instanceof ScraperError ||
    (typeof e === "object" &&
      e !== null &&
      "kind" in e &&
      "retryable" in e &&
      typeof (e as { kind: unknown }).kind === "string")
  );
}
