# The Review Dash

A simple internal dashboard for viewing AliveCor KardiaMobile product reviews.

The application fetches reviews from Amazon (or mock data), stores them in PostgreSQL with deduplication, exposes REST APIs, and displays the latest 20 reviews in a Next.js dashboard.

## Prerequisites

* Node.js 20+
* npm 10+
* Docker Desktop
* Git

By default, the application uses mock review data because Amazon may block automated scraping. To try live scraping, set `USE_MOCK_REVIEWS=false` in `.env`.

## Getting Started

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd review-dashboard
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

### 3. Start PostgreSQL

```bash
docker compose up -d
```

### 4. Run database migrations

```bash
npm run db:migrate
```

### 5. Start the application

```bash
npm run dev
```

Open:

```
http://localhost:3000
```

### 6. Load reviews

Click **Refresh Reviews** on the dashboard or call the sync API.

The application fetches reviews, removes duplicates, stores them in PostgreSQL, and displays the latest 20 reviews.

---

## REST APIs

| Method | Endpoint            | Description                   |
| ------ | ------------------- | ----------------------------- |
| GET    | `/api/reviews`      | Returns the latest 20 reviews |
| POST   | `/api/reviews/sync` | Fetches and stores reviews    |

Example:

```bash
curl -X POST http://localhost:3000/api/reviews/sync

curl http://localhost:3000/api/reviews
```

---

## Design

* Dashboard reads data only from the backend.
* Reviews are stored in PostgreSQL.
* Duplicate reviews are avoided using Prisma upsert.
* If live scraping fails, the application falls back to mock data.

---

## Environment Variables

| Variable                   | Description                         |
| -------------------------- | ----------------------------------- |
| `DATABASE_URL`             | PostgreSQL connection string        |
| `USE_MOCK_REVIEWS`         | Enable or disable mock reviews      |
| `SYNC_REVIEWS_PER_PRODUCT` | Maximum reviews fetched per product |

---

## Useful Commands

```bash
npm run dev
npm run build
npm run start
npm run db:migrate
npm run db:studio
```

---

## Tech Stack

* Next.js
* React
* TypeScript
* PostgreSQL
* Prisma
* Tailwind CSS
* Playwright
* Cheerio
* Docker

---

## Project Structure

```
src/
├── app/
│   ├── api/reviews/
│   └── page.tsx
├── components/
└── lib/
    └── reviews/
```
