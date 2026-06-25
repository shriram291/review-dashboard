# The Review Dash

Full-stack review dashboard built with Next.js App Router, PostgreSQL, Prisma,
Tailwind CSS, and shadcn/ui-style components.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env` from `.env.example` and set `DATABASE_URL`.

For Supabase, use the pooled PostgreSQL connection string from Project Settings
> Database. For local development, the included Docker Compose file starts a
PostgreSQL database that matches `.env.example`.

3. Start local Postgres if you are not using Supabase:

```bash
docker compose up -d
```

4. Create the database tables:

```bash
npm run db:migrate
```

5. Start the app:

```bash
npm run dev
```

Open http://localhost:3000 and click **Refresh** to ingest reviews. The dashboard
then reads the latest 20 stored reviews from `/api/reviews`.

## API

- `GET /api/reviews` returns the latest 20 reviews, newest first.
- `POST /api/reviews/refresh` fetches configured product sources, normalizes
  reviews, stores new rows, and skips duplicates.

## Deduplication

Each fetched review is normalized and assigned a stable `dedupeKey`. If the
upstream review has an external ID, the key is based on source plus that ID. If
not, the key is a hash of source, product URL, author, rating, title, body, and
review date. PostgreSQL enforces a unique constraint on this key, so repeated
refreshes cannot insert the same review twice.

The Amazon fetcher attempts a live request, but if the page is blocked, slow, or
does not contain parseable review markup, it records the issue and ingests
deterministic fallback reviews through the same storage path. That keeps the app
reviewable while preserving the source boundary and dedupe behavior.
