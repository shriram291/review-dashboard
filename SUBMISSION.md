**Note: this file must be entirely hand-typed by you. Do not generate or edit it with any AI tool. Any SUBMISSION.md containing AI-generated content will be voided.**


# Assumptions
1. "recent/latest" was interpreted as 'newest-first' over the reviews that Amazon exposes on the product page as it's '/dp/' product page serves only top reviews ranked by helpfulness. Real recent reviews lives at '/product-reviews/?sortBy=recent' which redirects to sigin page.
2. Amazon offers no date filter so every run requests the same page.
3. Kept all the reviews from different countries with 'country' as a filter. Because dropping them would leave approximatley 20 reviews with no headroom against the requirement.
4. Dates only store the day not the exact time so if 2 reviews has the same date, we use external_id to decide which one comes first which in turn keeps the order same evrytime when data is loaded.

# Planning and decisions

1. Initially built the scrapper using Playwright, but after testing the amazon product page, I found it was not necessary.
    A simple fetch request with a browser user agent returns the product page with the reviews already present in html which is server rendered. Since there was no javascript execution, a headless browser is of no benefit.
2. Using playwright add unncessary overhead as it takes around 2-3 seconds to start, uses more memory and introduces a separate python runtime.
3. So decided to use 'fetch' with 'cheerio' keeping everything in a single application, making the scraper simple, faster and easier to run.
4. Pagination endpoint needs login irrespective of browser or http.
5. But I kept the useful part which provided correct hooks.

WAF discovery:
 while testing I found that fetch was receiving the captcha page, whereas curl returned the actual product page. After comparing the requests, I got to know that amazon does bot protection checks for a bowser-consistent set of HTTP headers. Matching the chrome's header especially including Broti support via Accept-Encoding: br allowed the real page to return.

Two things shaped the code, 
1. Bot walls comback as HTTP 200 and so res.ok was not valid and the fetch layer validates response content not just the status.
2. This is exactly the slow or rate limited inconsisitent scenario met for real.



# What you built
I divided the work phase wise. I worked with claude as a pair programmer, moving step by step and file by file, reviewing and testing each phase before moving on.
And I have mentioned eveything thing below on what has done in each phase.

Phase0: 
1. Resolved the three amazon product links to their ASINs and built a small prototype to verify that I could fetch a page, extract reviews and print them. This is where i discovered WAF or capctha behaviour.

Phase1: Basic setup
1. I have done the scaffolding. I have setup nextjs app router and installed shadcn. Added libraries phase-by-phase so every entry in package.json maps to a feature. 
2. Checked and fixed few setup issues using claude.

Phase2: Postgres setup via docker
1. Setup the postgres using docker, added envs and validated them with zod so the app fails early if configuration is wrong.
2. While testing, I found that my local postgres was already using port 5432 which resulted in conflict and then I  changed the port to 5433 to connect to correct db.

Phase3: Schema and migration
1. Created 3 tables - products, reviews and ingest_runs using Drizzle orm.
2. Chose drizzle over prisma because it is simple, lightweight queries and no code geneartion step.
3. Stored 3 different dates:
    reviewed_at: when customer posted the review
    first_seen_at: when the review was 1st scrapped
    last_seen_at: updated on every run to confirm review is still there.
4. verified the unique constraint by trying to insert the same review twice.

Phase4: fetch layer implementation
1. Built a typed fetch layer with timeouts, retries, bot detection, and delays between requests  to make scraping more reliable.
2. While testing, I found that using 'instanceof' to identify custom errors was unreliable due to module loading. I replaced it with a simple error 'kind' field and a type guard, which worked consistently.

Phase5: Parsing & Testing
1. Created a parser using Cheerio making it easy to test with saved HTML files.
2. Added 20 unit tests and fixed a few parsing issues, including incorrect verified-purchase detection and unwanted screen-reader text appearing in review bodies.
3. Committed real HTML fixtures, which are used both for parser tests and as an offline fallback (SCRAPE_MODE=fixture).

Phase6: Ingest Pipeline
1. Built an ingest pipeline that fetches, parses, and stores reviews for each product while logging every run. If one product fails, the others continue to be processed.
2. Used dependency injection so the same ingest logic works for both the API and the CLI without duplicating code.
3. Verified idempotency by running the pipeline twice: the first run inserted new reviews, while the second updated existing ones without creating duplicates.

Phase7: REST api
1. Built APIs to fetch reviews, trigger an ingest, and check application health.
2. Added input validation for query parameters, limits on the number of results returned, and optional token-based protection for the ingest endpoint.
3. Kept database queries separate from the API handlers to make the code easier to maintain.

Phase8: Dashboard
1. Built a responsive dashboard that displays the latest 20 reviews with details like rating, title, author, date, product, country, and verification status.
2. Added loading, error, and empty states so the UI gives clear feedback in every situation.
3. The dashboard fetches data through the REST API instead of querying the database directly, ensuring the API is fully tested and used.

Phase9: Filters & Scheduled Ingest
1. Added filters for rating, product and country, with values stored in the URL so they can be shared or refreshed.
2. Added a refresh button to trigger a new ingest and display the latest run time.
3. Set up a GitHub Actions workflow to run the ingest automatically every day, avoiding node-cron since it isn't reliable for serverless deployments.


# Tools & tech stack
Nextjs(app router)16, typescript, tailwind css v4, shadcn/ui, postgres 17, drizzle orm,
node, cheerio, zod, vitest, dotenv, lucide react, 

# AI tools used
Used opus 4.8 model from claude for execution and to discuss some tradeoffs.

# Representative prompts
1. 'Analyze the Amazon product page before deciding on a scraping approach"
    Helped verify that reviews were already server-rendered, so Playwright was unnecessary.
2. 'Write a script to fetch Amazon reviews and print them to the console"
   Created the initial prototype, which also revealed Amazon's WAF/CAPTCHA behavior.
3. "Review this implementation and suggest improvements phase by phase."
    Used throughout development to refine the architecture, fix bugs, and improve code quality.

# Catching AI mistakes
1. The suggested selector marked every review as verified. By comparing the number of badges with the number of reviews, I found the selector was wrong and changed it to the correct badge scoped within each review.
2. Even though all tests passed, I checked the actual output and noticed extra accessibility text in the review body. I updated the parser and added a regression test.
3. Identified Port 5432 collision and moved to other port.

# AI reliance & cost (optional)
Used heavily for execution.
Around 6 lakh plus tokens consumed for output generated and 2000 tokens for input.
Including cache tokens total tokens is approximately 109M.
