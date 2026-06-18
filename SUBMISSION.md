**Note: this file must be entirely hand-typed by you. Do not generate or edit it with any AI tool. Any SUBMISSION.md containing AI-generated content will be voided.**

# Assumptions
There will be a API that will give all reviews or a web scrapper already present.
REviews are deduplicateed using "author + review date + product name"
Sentinment analysis is optional (Needs gemini api key)

# What you built
A full stack review dashboard
Reviews are stored in PostgreSQL and shown through a REST API.
The UI shows the latest reviews in a card layout with infinite scroll, dark/light mode, and an optional "Analyze Sentiment" button.
Docker Compose runs the app and database together with auto migration and seeding.

# Tools & tech stack
Next.js
TypeScript
PostgreSQL
Google Gemini
Docker Compose

# AI tools used
Cursor with opus 4.6 model for planning & building the product.

# Representative prompts
"Plan the review dashboard with Prisma, Docker, and Gemini sentiment analysis."
"Ask doubt, don't assume"
"Why is sentiment analysis returning analyzed: 0?"

# Catching AI mistakes
npm install failed because of VPN
Gemini hit free-tier rate limits, so batch size and retry logic were adjusted

# AI reliance & cost (optional)
Cache Read
1,106,440
Cache Write
12,263
Input
10
Output
4,758
Total
1,123,471