# Review Dashboard

An internal tool for monitoring product reviews for AliveCor products (KardiaMobile). This application fetches reviews from Amazon, stores them in a PostgreSQL database with robust deduplication, and displays them on a clean, modern dashboard.

## Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Database:** PostgreSQL 15
- **Styling:** Tailwind CSS
- **UI Components:** shadcn/ui (Radix UI)
- **API:** Custom REST API within Next.js
- **Containerization:** Docker Compose for local PostgreSQL

## Prerequisites

- Node.js 18+ 
- Docker and Docker Compose
- npm or yarn

## Setup Instructions

### 1. Environment Configuration

Clone the repository and create a `.env` file from the example:

```bash
cp .env.example .env
```

The default values in `.env.example` are configured to work with the provided Docker Compose setup.

### 2. Start PostgreSQL

Run the following command to start the database:

```bash
docker-compose up -d
```

This will:
- Pull the PostgreSQL 15 image.
- Start the database container.
- **Automatically run migrations** from `db/schema.sql` to initialize the `reviews` table.

### 3. Install Dependencies

```bash
npm install
```

### 4. Run the Application

Start the Next.js development server:

```bash
npm run dev
```

The application will be available at [http://localhost:3000](http://localhost:3000).

## How It Works

### Fetching & Storage
The application includes a **Mock Fetcher** (`fetcher/mock_fetcher.ts`) that simulates the messy reality of web scraping:
- **Rate Limiting/Failures:** Simulates a ~15-20% failure rate per source.
- **Latency:** Realistic network delays (500ms - 2000ms).
- **Inconsistent Data:** Occasionally missing titles or varying review counts.
- **Robust Deduplication:** Uses a unique `external_id` (hash of source, author, date, and content) to ensure no duplicate reviews are stored.

### REST API
- `GET /api/reviews`: Returns the latest 20 reviews from the database, sorted by review date.
- `POST /api/refresh`: Triggers the mock fetcher and syncs new reviews to the database.

### Dashboard UI
Built with shadcn/ui components, featuring:
- Real-time refresh (triggers `POST /api/refresh` then re-fetches data).
- Loading skeletons for a smooth initial experience.
- Error handling with toast notifications.
- Responsive grid layout for review cards.

## Project Structure

- `/app`: Next.js App Router pages and API routes.
- `/components/ui`: shadcn/ui components.
- `/db`: Database schema and initialization SQL.
- `/fetcher`: Mock scraping and sync logic.
- `/lib`: Shared utilities (database connection, etc).
