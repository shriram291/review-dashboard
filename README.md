# The Review Dash

A small internal tool that pulls recent customer reviews for AliveCor / Kardia
products from Amazon into PostgreSQL and shows the **latest 20, newest first** on
a dashboard — served through its own REST API.

![Dashboard](docs/screenshot.png)

> Assignment brief in [`TASK.md`](TASK.md). Design decisions and trade-offs are
> written up in `SUBMISSION.md`.

---

## Features

- **Scrape → store → serve → display**, cleanly separated. The dashboard reads
  only from the REST API; it never touches Amazon on page load.
- **Deduplication** at the database layer (`UNIQUE (source, external_id)`), so
  re-running ingestion is idempotent — safe for a daily job.
- **Resilient fetching**: browser-consistent headers, per-request timeout, retry
  with exponential backoff + jitter, and content-based bot-wall detection
  (Amazon serves CAPTCHAs with HTTP 200, so status alone can't be trusted).
- **Offline mode** (`SCRAPE_MODE=fixture`): parses committed sample HTML, so the
  app runs with no network or when the source blocks the reviewer's IP.
- **REST API** with zod-validated query params and filtering.
- **Dashboard** with rating / product / country filters (URL-driven), a refresh
  action, a "last refreshed" indicator, and loading / empty / error states.
- **Scheduled ingestion** via a GitHub Actions workflow (or local cron).
- **Unit tests** (vitest) for the parser and date handling, run against real
  committed fixtures.

## Tech stack

Next.js 16 (App Router) · TypeScript · PostgreSQL 17 · Drizzle ORM · `pg` ·
Tailwind CSS v4 · shadcn/ui · cheerio · zod · vitest · Docker Compose.

---

## Prerequisites

- **Node.js 20+**
- **Docker** (for PostgreSQL) — or your own PostgreSQL if you prefer

## Quick start (from a clean clone)

```bash
# 1. Install dependencies
npm install

# 2. Create your env file (defaults work out of the box)
cp .env.example .env

# 3. Start PostgreSQL
docker compose up -d

# 4. Apply the database migration
npm run db:migrate

# 5. Pull reviews into the database
npm run ingest            # live scrape from Amazon
# or, with no network / if Amazon blocks you:
#   SCRAPE_MODE=fixture npm run ingest

# 6. Start the app
npm run dev
```

Open <http://localhost:3000>.

> **Port note:** the container maps PostgreSQL to host port **5433**, not the
> default 5432, to avoid clashing with a PostgreSQL you may already have
> installed locally. Change `POSTGRES_PORT` (and `DATABASE_URL`) in `.env` if
> needed.

> **If the live scrape gets blocked** (Amazon may serve a CAPTCHA to some IPs),
> run ingestion in fixture mode — `SCRAPE_MODE=fixture npm run ingest` — to load
> the committed sample data and see the full app working.

---

## Environment variables

All configured in `.env` (see `.env.example`):

| Variable | Purpose |
| --- | --- |
| `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_DB` | Container credentials |
| `POSTGRES_PORT` | Host port for the container (default `5433`) |
| `DATABASE_URL` | App connection string — must match the values above |
| `SCRAPE_MODE` | `live` (fetch from Amazon) or `fixture` (committed HTML) |
| `INGEST_TOKEN` | Optional. If set, `POST /api/ingest` requires `Authorization: Bearer <token>` |

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the app (dev) |
| `npm run build` / `npm start` | Production build / serve |
| `npm run ingest` | Run one ingestion pass (respects `SCRAPE_MODE`) |
| `npm run db:migrate` | Apply migrations |
| `npm run db:generate` | Generate a new migration from the schema |
| `npm run db:studio` | Browse the database in Drizzle Studio |
| `npm test` | Run the unit tests |
| `npm run lint` | Lint |

---

## REST API

| Endpoint | Description |
| --- | --- |
| `GET /api/reviews` | Latest reviews, newest first. Query params below. |
| `POST /api/ingest` | Trigger an ingestion run. Optional bearer-token guard. |
| `GET /api/health` | DB connectivity + summary of the last ingest run. |
| `GET /api/facets` | Distinct filter values (products, countries) + last run. |

**`GET /api/reviews` query params** (all optional, validated):

| Param | Default | Notes |
| --- | --- | --- |
| `limit` | `20` | 1–100; values above 100 are rejected (400) |
| `offset` | `0` | Pagination |
| `rating` | — | 1–5 |
| `source` | — | e.g. `amazon.in` |
| `country` | — | e.g. `India` |
| `productId` | — | Filter to one product |

Response shape: `{ data: Review[], meta: { total, limit, offset, filters } }`.

```bash
curl "http://localhost:3000/api/reviews?rating=5&limit=5"
curl -X POST http://localhost:3000/api/ingest
```

---

## Scheduled ingestion

Ingestion is idempotent, so it's safe to run on a schedule.

- **GitHub Actions:** [`.github/workflows/ingest.yml`](.github/workflows/ingest.yml)
  calls the deployed `POST /api/ingest` daily. Set repository secrets `APP_URL`
  and `INGEST_TOKEN`.
- **Local cron:** `0 2 * * * cd /path/to/app && npm run ingest`
- **Windows Task Scheduler:** run `npm run ingest` in the project directory daily.

---

## Testing

```bash
npm test
```

The parser is a pure function (`HTML → reviews`), tested against the three
committed fixtures in `fixtures/amazon/`. Date/country parsing is unit-tested
separately. Regenerate the fixtures with `npx tsx scripts/save-fixtures.mts`.

---

## Data notes & known limitations

These are properties of the source, documented deliberately:

- **Curated, not fully chronological.** Amazon's public product page shows a
  *curated* set of reviews (ranked by helpfulness), not a complete recent feed.
  True recency + pagination requires a signed-in session
  (`/product-reviews/?sortBy=recent` redirects to login). So "latest 20" is
  sorted newest-first over the reviews Amazon exposes — roughly ~30 across the
  three products. A daily job accumulates new ones over time via dedup.
- **Day-precision dates.** Amazon exposes the review date to the day only;
  same-day reviews are ordered by review id as a deterministic tiebreaker.
- **Multi-locale.** Reviews from other countries (multiple languages) are
  included and exposed via the country filter, rather than dropped.
- **A production version** would use the Amazon Selling Partner API (available to
  the brand owner) instead of scraping, for complete and reliable review data.

## Project structure

```
src/
  app/
    page.tsx                 dashboard page
    api/reviews|ingest|health|facets/route.ts   REST API
  components/                dashboard UI (shadcn)
  db/
    schema.ts  create.ts  client.ts  queries.ts
  lib/
    scraper/                 fetch + parse + fixtures (pure, tested)
    ingest.ts                fetch → parse → dedup-upsert orchestration
    env.ts  validation.ts
scripts/
  ingest.mts                 CLI entry for ingestion
  save-fixtures.mts          regenerate test fixtures
drizzle/                     generated SQL migrations
fixtures/amazon/             committed sample pages (test input + offline mode)
fetch-reviews.mjs            standalone investigation spike (zero-dependency)
```
