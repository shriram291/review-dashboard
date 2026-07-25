/**
 * Standalone spike: fetch and print the reviews for ONE Amazon product.
 *
 *   node fetch-reviews.mjs                 # defaults to KardiaMobile 6L
 *   node fetch-reviews.mjs B09TQ3ZN8V      # or pass any ASIN
 *
 * Deliberately zero-dependency so it runs before the project has a
 * package.json. That forces regex-based HTML extraction here; the real
 * implementation replaces this with cheerio once the app is scaffolded.
 *
 * What this file is really for: proving the read path works against the live
 * source, and pinning down the two non-obvious behaviours we measured —
 *   1. the full browser header set is required, not just a User-Agent
 *   2. Amazon serves bot-walls with HTTP 200, so `res.ok` cannot be trusted
 */

const ASIN = process.argv[2] || 'B07RQW6SD5';

const PRODUCT_NAMES = {
  B07RQW6SD5: 'KardiaMobile 6L ECG Monitor',
  B01A4W8AUK: 'AliveCor Mobile ECG Device',
  B09TQ3ZN8V: 'KardiaMobile Card',
};

const TIMEOUT_MS = 20_000;
const MAX_ATTEMPTS = 3;

/**
 * Measured, not guessed: sending only a User-Agent (or UA + Accept-Language)
 * returns a CAPTCHA page with status 200. A complete, Chrome-consistent set
 * returns the real page. `Accept-Encoding` must include `br` — undici defaults
 * to "gzip, deflate", which no real Chrome would ever send, and that
 * inconsistency alone is enough to get flagged.
 */
const BROWSER_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
    '(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  Accept:
    'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,' +
    'image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7',
  'Accept-Language': 'en-IN,en-GB;q=0.9,en;q=0.8',
  'Accept-Encoding': 'gzip, deflate, br',
  'Upgrade-Insecure-Requests': '1',
  'Sec-Fetch-Dest': 'document',
  'Sec-Fetch-Mode': 'navigate',
  'Sec-Fetch-Site': 'none',
  'Sec-Fetch-User': '?1',
  'sec-ch-ua': '"Google Chrome";v="131", "Chromium";v="131", "Not_A Brand";v="24"',
  'sec-ch-ua-mobile': '?0',
  'sec-ch-ua-platform': '"Windows"',
  'Cache-Control': 'max-age=0',
  Connection: 'keep-alive',
};

const c = {
  reset: '\x1b[0m', bold: '\x1b[1m', dim: '\x1b[2m',
  red: '\x1b[31m', green: '\x1b[32m', yellow: '\x1b[33m',
  blue: '\x1b[34m', cyan: '\x1b[36m', grey: '\x1b[90m',
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ------------------------------------------------------------------ fetch */

async function fetchProductPage(asin) {
  const url = `https://www.amazon.in/dp/${asin}`;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const res = await fetch(url, {
        headers: BROWSER_HEADERS,
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });

      // 429 and 5xx are transient — worth another attempt.
      if (res.status === 429 || res.status >= 500) {
        throw new Error(`retryable HTTP ${res.status}`);
      }
      // Any other non-2xx is not going to fix itself.
      if (!res.ok) {
        throw Object.assign(new Error(`HTTP ${res.status}`), { fatal: true });
      }

      const html = await res.text();

      // The critical check. A bot-wall arrives as 200 OK with a ~4 KB body,
      // so validating the *content* is the only reliable success signal.
      // Not retryable: backing off harder does not talk us past a CAPTCHA.
      if (/api-services-support@amazon|Enter the characters you see below/i.test(html)) {
        throw Object.assign(
          new Error(`bot-wall served (HTTP 200, ${html.length} bytes)`),
          { fatal: true }
        );
      }
      if (html.length < 50_000) {
        throw new Error(`implausibly small body (${html.length} bytes)`);
      }

      return { html, url, attempts: attempt };
    } catch (err) {
      if (err.fatal || attempt === MAX_ATTEMPTS) {
        throw new Error(`${asin}: ${err.message} (after ${attempt} attempt(s))`);
      }
      // Jitter prevents parallel retries from re-synchronising and hitting
      // the origin in lockstep.
      const backoff = 2 ** (attempt - 1) * 1000 + Math.random() * 400;
      console.log(`${c.yellow}  ! ${err.message} — retrying in ${Math.round(backoff)}ms${c.reset}`);
      await sleep(backoff);
    }
  }
}

/* ------------------------------------------------------------------ parse */

const ENTITIES = {
  '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"',
  '&#39;': "'", '&#x27;': "'", '&nbsp;': ' ', '&apos;': "'",
};

const decode = (s) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
    .replace(/&[a-z]+;/gi, (m) => ENTITIES[m] ?? m);

const stripTags = (s) => decode(s.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();

const clean = (s) => (s ? stripTags(s) || null : null);

/**
 * Structural markers for where a review body ends. Everything after the first
 * of these belongs to the footer widgets, not the review. Cutting on structure
 * rather than on phrases like "Helpful" avoids truncating a genuine review that
 * happens to use the word.
 */
const BODY_END_MARKERS = [
  'data-hook="reviewExpandButtonContainer"',
  'data-hook="translationSpinner"',
  'data-hook="helpful-vote-statement"',
  'helpful-votes-container',
];

/** Text injected by Amazon's expand/collapse control — never part of a review. */
const UI_NOISE = [
  'Brief content visible, double tap to read full content.',
  'Full content visible, double tap to read brief content.',
  'Read moreRead less',
  'Read more',
  'Read less',
];

function stripUiNoise(text) {
  if (!text) return null;
  let out = text;
  for (const noise of UI_NOISE) out = out.split(noise).join(' ');
  return out.replace(/\s+/g, ' ').trim() || null;
}

const MONTHS = {
  january: 0, february: 1, march: 2, april: 3, may: 4, june: 5,
  july: 6, august: 7, september: 8, october: 9, november: 10, december: 11,
};

/** "Reviewed in India on 5 June 2021" -> Date (day precision is all we get). */
function parseReviewDate(raw) {
  const m = raw?.match(/on\s+(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/);
  if (!m) return null;
  const month = MONTHS[m[2].toLowerCase()];
  return month === undefined ? null : new Date(Date.UTC(+m[3], month, +m[1]));
}

/** "Reviewed in India on ..." -> "India" */
const parseCountry = (raw) => raw?.match(/Reviewed in (?:the )?(.+?) on /)?.[1] ?? null;

/**
 * Split the page into review blocks. Reviews are siblings, so slicing from one
 * `data-hook="review"` to the next is sufficient for a spike. cheerio will do
 * this properly in the real implementation.
 */
function splitReviewBlocks(html) {
  const marker = 'data-hook="review"';
  const starts = [];
  let i = html.indexOf(marker);
  while (i !== -1) {
    // Back up to the opening <div that carries the review id.
    const open = html.lastIndexOf('<div', i);
    starts.push(open === -1 ? i : open);
    i = html.indexOf(marker, i + marker.length);
  }
  return starts.map((s, n) => html.slice(s, starts[n + 1] ?? s + 20_000));
}

function parseReviews(html, { asin, url }) {
  const reviews = [];
  const warnings = [];

  for (const block of splitReviewBlocks(html)) {
    const externalId = block.match(/id="(R[A-Z0-9]{8,})"/)?.[1] ?? null;
    const author = clean(block.match(/class="a-profile-name">([\s\S]*?)<\/span>/)?.[1]);

    // NOTE: the hooks are `reviewTitle` and `reviewText` — NOT the widely
    // cited `review-title` / `review-body`, which do not exist on this markup.
    const title = clean(block.match(/data-hook="reviewTitle"[^>]*>([\s\S]*?)<\/h5>/)?.[1]);
    const rawDate = clean(block.match(/data-hook="review-date"[^>]*>([\s\S]*?)<\/span>/)?.[1]);

    // Body text sits between the reviewText tag and the review footer.
    // Two boundaries matter, and both were found by inspecting real markup:
    //   start — AFTER the opening tag closes, or `data-hook="reviewText"
    //           class="..."` leaks in as text (stripTags only drops <...> pairs)
    //   end   — at the first footer marker, or the helpful-vote and report-abuse
    //           widgets append "3 people found this helpful Helpful Sending
    //           feedback..." to every review body
    const hookAt = block.indexOf('data-hook="reviewText"');
    const textStart = hookAt === -1 ? -1 : block.indexOf('>', hookAt);
    let body = null;
    if (textStart !== -1) {
      // Back each boundary up to the `<` that opens its tag. Cutting at the
      // attribute itself would leave a dangling `<div` that stripTags cannot
      // remove, since it only matches complete <...> pairs.
      const ends = BODY_END_MARKERS
        .map((m) => block.indexOf(m, textStart))
        .filter((i) => i !== -1)
        .map((i) => block.lastIndexOf('<', i));
      const textEnd = ends.length ? Math.min(...ends) : block.length;
      body = stripUiNoise(clean(block.slice(textStart + 1, textEnd)));
    }

    // Rating lives in visually-hidden alt text: "5 out of 5 stars".
    const ratingRaw = block.match(
      /data-hook="review-star-rating"[\s\S]{0,300}?a-icon-alt">([\s\S]*?)<\/span>/
    )?.[1];
    const rating = clean(ratingRaw)?.match(/([\d.]+)\s+out of/)?.[1];

    // `avp-badge` is the badge itself. `review-badges` is only its container
    // and is present regardless of contents, so it over-reports verified.
    const verified = /data-hook="avp-badge"/.test(block);

    // Field-level tolerance: one missing field degrades that field alone.
    // Drop a row only when nothing usable is left, and say so out loud.
    if (!externalId || (!title && !body)) {
      warnings.push(`dropped review (id=${externalId ?? 'none'}) — no usable content`);
      continue;
    }

    reviews.push({
      externalId,
      asin,
      rating: rating ? Number(rating) : null,
      title,
      body,
      author,
      rawDate,
      reviewedAt: parseReviewDate(rawDate),
      country: parseCountry(rawDate),
      verifiedPurchase: verified,
      source: 'amazon.in',
      sourceUrl: url,
    });
  }

  return { reviews, warnings };
}

/* ----------------------------------------------------------------- output */

const stars = (r) =>
  r === null
    ? `${c.grey}  ?  ${c.reset}`
    : `${c.yellow}${'★'.repeat(Math.round(r))}${c.grey}${'☆'.repeat(5 - Math.round(r))}${c.reset}`;

const fmtDate = (d) => (d ? d.toISOString().slice(0, 10) : 'unknown');

/* ------------------------------------------------------------------- main */

async function main() {
  const name = PRODUCT_NAMES[ASIN] ?? ASIN;
  console.log(`\n${c.bold}${c.blue}Fetching reviews — ${name}${c.reset} ${c.grey}(${ASIN})${c.reset}\n`);

  const startedAt = Date.now();
  const { html, url, attempts } = await fetchProductPage(ASIN);
  const { reviews, warnings } = parseReviews(html, { asin: ASIN, url });

  console.log(
    `${c.green}✓${c.reset} ${(html.length / 1024).toFixed(0)} KB in ${Date.now() - startedAt}ms ` +
    `(${attempts} attempt) → ${c.bold}${reviews.length}${c.reset} reviews parsed`
  );
  for (const w of warnings) console.log(`${c.yellow}! ${w}${c.reset}`);

  // Newest first. externalId breaks ties because Amazon gives day precision
  // only — without it, same-day ordering varies arbitrarily between runs.
  const sorted = [...reviews].sort(
    (a, b) =>
      (b.reviewedAt?.getTime() ?? 0) - (a.reviewedAt?.getTime() ?? 0) ||
      a.externalId.localeCompare(b.externalId)
  );

  for (const [i, r] of sorted.entries()) {
    const badge = r.verifiedPurchase
      ? `${c.green}✓ verified${c.reset}`
      : `${c.grey}unverified${c.reset}`;

    console.log(
      `\n${c.bold}${String(i + 1).padStart(2)}.${c.reset} ${stars(r.rating)} ` +
      `${c.bold}${r.title ?? `${c.grey}(no title)`}${c.reset}`
    );
    console.log(
      `    ${c.cyan}${r.author ?? 'anonymous'}${c.reset} ${c.grey}·${c.reset} ` +
      `${fmtDate(r.reviewedAt)} ${c.grey}·${c.reset} ${badge} ` +
      `${c.grey}· ${r.country ?? '?'} · ${r.externalId}${c.reset}`
    );
    if (r.body) {
      const snippet = r.body.length > 240 ? `${r.body.slice(0, 240)}…` : r.body;
      console.log(`    ${c.dim}${snippet}${c.reset}`);
    }
  }

  const rated = reviews.filter((r) => r.rating !== null);
  const avg = rated.length
    ? (rated.reduce((s, r) => s + r.rating, 0) / rated.length).toFixed(2)
    : 'n/a';
  const uniqueIds = new Set(reviews.map((r) => r.externalId)).size;

  console.log(`\n${c.bold}${c.blue}Summary${c.reset}`);
  console.log(`  parsed          : ${reviews.length}`);
  console.log(
    `  unique ids      : ${uniqueIds}` +
      (uniqueIds === reviews.length
        ? ` ${c.green}(safe as a dedup key)${c.reset}`
        : ` ${c.red}(COLLISION — not safe as a dedup key)${c.reset}`)
  );
  console.log(`  average rating  : ${avg}`);
  console.log(`  with a date     : ${reviews.filter((r) => r.reviewedAt).length}/${reviews.length}`);
  console.log(`  with a body     : ${reviews.filter((r) => r.body).length}/${reviews.length}`);
  console.log(`  verified        : ${reviews.filter((r) => r.verifiedPurchase).length}/${reviews.length}`);
  console.log(`  countries       : ${[...new Set(reviews.map((r) => r.country))].join(', ')}\n`);
}

main().catch((err) => {
  console.error(`\n${c.red}✗ ${err.message}${c.reset}\n`);
  process.exit(1);
});
