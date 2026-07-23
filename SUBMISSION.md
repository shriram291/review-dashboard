# Submission

## Assumptions
application supports one Amazon product at a time.
scraper assumes an authenticated amazon browser profile is available.


## What you built
Built review analytics dashboard.
Used Playwright to scrape amazon reviews.
Stored reviews in PostgreSQL using prisma.
Built REST APIs for fetching reviews.
Dashboard displays total reviews, average rating, rating distribution, and recent reviews.
Prevented duplicate reviews using hashing.


## Tools & tech stack
Next.js
TypeScript
PostgreSQL
Prisma ORM
Playwright
Tailwind CSS
Git & GitHub


## AI tools used
ChatGPT - flow of the project
Claude - for scrapper, playwright authentication


## Representative prompts

can I scrape Amazon reviews using Playwright?
why is Prisma giving a unique constraint error?
how do I configure Playwright to use a persistent browser profile?
why isn't my fetch route updating the dashboard after scraping?


## Catching AI mistakes
AI suggested code that didn't match my Prisma schema, so I updated it to use my actual model.
AI assumed the scraper accepted parameters, but my implementation did not.
AI generated code that compiled but didn't work correctly with my project structure.

## AI reliance & cost (optional)

