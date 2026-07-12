# AliveCore Review Dash

A full-stack Next.js 16 application designed to monitor customer feedback, star ratings, and sentiment for AliveCore's devices (KardiaMobile Single Lead, KardiaMobile 6L, and KardiaMobile Card). 

This dashboard scrapes recent reviews from Amazon India, stores them securely in a PostgreSQL database with automatic deduplication, and displays dynamic analytics and a searchable/filterable listing.

---

## 🗺️ System Architecture

The following diagram illustrates the hybrid data ingestion, AI processing, caching, and rendering architecture of the application:

```mermaid
graph TD
    User([User]) -->|Clicks Refresh| UI[Dashboard UI]
    UI -->|Triggers Server Action| Action[refreshReviewsAction]
    Action -->|Concurrently Scrapes| Scraper[Amazon Scraper / Mock Fallback]
    Scraper -->|Extracts Reviews| Action
    Action -->|Checks Duplicates| DB[(PostgreSQL Database)]
    Action -->|Sends New Reviews| Agent[LangGraph AI Agent]
    Agent -->|1. Classifies Sentiment| Sentiment[deepseek-v4-flash]
    Agent -->|2. Theme Tagger| Tagger[deepseek-v4-flash]
    Tagger -->|3. Programmatic Validator| Validator{Validator Node}
    Validator -->|Invalid: Loop & Correct| Tagger
    Validator -->|Valid| Agent
    Agent -->|Saves Enriched Reviews| DB
    Action -->|updateTag 'reviews'| Cache[Next.js 16 Cache Components]
    Cache -->|Triggers UI Re-render| UI
```

---

## 🛠️ Tech Stack
* **Frontend/Backend:** Next.js 16 (App Router, Turbopack)
* **Database:** PostgreSQL (with Docker Compose)
* **ORM:** Drizzle ORM
* **Scraper:** Cheerio (with resilient mock fallback)
* **Styling & UI:** Tailwind CSS, Radix UI, shadcn/ui, Lucide Icons
* **Package Manager / Runtime:** Bun

---

## 🚀 Getting Started

You can run the entire application stack (Web App + Database) in a single command using Docker, or run it locally for development.

### Method A: Running the Entire Stack via Docker Compose (Recommended)

1. **Environment Setup:** Copy the example environment variables:
   ```bash
   cp .env.example .env.local
   ```
2. **Start the Stack:** Build and run the containers:
   ```bash
   docker compose up --build -d
   ```
   *This command spins up the database, compiles the Next.js production build, automatically runs the database migrations, and hosts the app on [http://localhost:3000](http://localhost:3000).*

---

### Method B: Running Locally (For Development)

1. **Environment Setup:** Copy the example environment variables:
   ```bash
   cp .env.example .env.local
   ```
2. **Start the Database Only:** Run the PostgreSQL container in the background:
   ```bash
   docker compose up postgres -d
   ```
3. **Install Dependencies:** Install packages using Bun:
   ```bash
   bun install
   ```
4. **Run Database Migrations:** Apply schemas locally:
   ```bash
   bun run db:push
   ```
5. **Start the Development Server:** Launch the local server:
   ```bash
   bun dev
   ```
   *Access the development dashboard at [http://localhost:3000](http://localhost:3000).*

---

## 📋 Features & Functionality

### 1. Ingestion Pipeline & Resiliency
* **Scraper:** Scrapes the three target Amazon India URLs concurrently.
* **Fallback Mode:** Amazon frequently presents CAPTCHAs or blocks simple HTTP requests. In these cases, the scraper catches the network/parsing errors, logs a warning, and falls back to a realistic mock dataset to keep the app working.
* **Mock Tagging:** Reviews generated from the mock dataset are automatically marked with the source `"Mock"` so they are easily recognizable in the dashboard.
* **Deduplication:** Review IDs are set with a database-level `UNIQUE` constraint. Duplicate reviews are skipped during insertion using `.onConflictDoNothing()`.

### 2. Self-Correcting AI Review Analyzer (LangGraph + DeepSeek)
* **Agentic Reflection Loop:** Uses a multi-step LangGraph workflow with a self-correcting reflection loop to analyze sentiments and tag review themes dynamically.
* **API Key Required:** To enable AI analysis, you must set `DEEPSEEK_API_KEY` in `.env.local`. If missing, the app gracefully bypasses the checks and saves default neutral/empty tags without crashing.
* **Detailed Documentation:** For a detailed breakdown of the graph architecture, self-correction nodes, and fallback workflows, see the [AI Agent Documentation](./docs/ai-agent.md).

### 3. Analytics Panel (Overall Stats)
* Displays statistics compiled over **all stored reviews** in the database.
* Includes total review count, overall average rating (with star indicators), star rating distribution percentages, and reviews per device.

### 4. Interactive Review List
* Displays the **latest 20 reviews** (sorted newest first) from the database.
* Features real-time client-side search (by title, body, or author).
* Provides multi-level filtering by rating (1-5 stars) and device product.
* Allows sorting by newest/oldest first and highest/lowest rating.

## 🔌 Architecture: API Routes vs. Server Actions

Although this application exposes a public API endpoint at `/api/reviews` (for third-party integrations or manual JSON fetching), the primary dashboard UI relies on Next.js **Server Actions** (`actions/reviewActions.ts`) for all user interactions, data mutations, and data queries.

* **Caching:** Server-side data-access functions leverage Next.js 16 **Cache Components** (`"use cache"`, `cacheLife`, `cacheTag`) to cache query outputs and maintain sub-millisecond response times.
* **On-Demand Revalidation:** Clicking the **Refresh** button triggers a Server Action that scrapes new reviews, runs them through the LangGraph AI pipeline, saves them to the DB, and immediately invalidates the cache tags (`updateTag('reviews')`), ensuring the UI updates with the latest data on demand.

---

## 🏗️ Folder Structure
* `actions/` - Server Actions (scraping operations, cached data-access queries)
* `app/` - Next.js routing and API endpoints (`GET /api/reviews`)
* `components/` - React components (Layout components, StatsPanel, and interactive ReviewsList)
* `drizzle/` - Schema definitions and migrations
* `lib/` - Shared services and utilities (Cheerio scraper)
