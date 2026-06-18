# Review Dash

An internal dashboard that displays recent product reviews for AliveCor KardiaMobile devices. Built with Next.js, PostgreSQL, Prisma, Tailwind CSS, and shadcn/ui.

## Prerequisites

- [Docker](https://docs.docker.com/get-docker/) and Docker Compose
- (Optional) A [Google Gemini API key](https://aistudio.google.com/apikey) for sentiment analysis

## Quick Start

```bash
# 1. Clone the repo
git clone https://github.com/shriram291/review-dashboard.git
cd review-dashboard

# 2. Copy the environment file and add your keys
cp .env.example .env
# Edit .env and add your GEMINI_API_KEY if you want sentiment analysis

# 3. Start everything (PostgreSQL + Next.js app)
docker compose up --build

# 4. Open the dashboard
# http://localhost:3000
```

The first startup will automatically run database migrations and seed ~100 sample reviews.

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string. Pre-configured for Docker. |
| `GEMINI_API_KEY` | No | Google Gemini API key for on-demand sentiment analysis. |

## Local Development (without Docker)

```bash
# Start just the database
docker compose up db -d

# Install dependencies
npm install

# Run migrations and seed
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/reviewdash" npx prisma migrate dev
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/reviewdash" npx prisma db seed

# Start the dev server
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/reviewdash" npm run dev
```

## Tech Stack

- **Next.js 16** with App Router and TypeScript
- **PostgreSQL 16** for data storage
- **Prisma 6** as the ORM with migrations and seeding
- **Tailwind CSS** and **shadcn/ui** for the UI
- **Google Gemini** for optional AI sentiment classification
- **Docker Compose** for single-command setup

## API Endpoints

- `GET /api/v1/reviews` - Fetch reviews with cursor pagination, sorted newest first
  - Query params: `limit`, `cursor`, `rating`, `source`
- `POST /api/v1/reviews/analyze` - Trigger Gemini sentiment analysis for all reviews

## Project Structure

```
src/
  app/
    page.tsx              # Dashboard page
    api/v1/reviews/       # REST API routes
  components/             # UI components (ReviewCard, HeaderBar, etc.)
  hooks/                  # Custom hooks (useReviews with infinite scroll)
  lib/                    # Prisma client, Gemini service, utilities
prisma/
  schema.prisma           # Database schema
  seed.ts                 # Seed script with ~100 realistic reviews
```
