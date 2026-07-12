**Note: this file must be entirely hand-typed by you. Do not generate or edit it with any AI tool. Any SUBMISSION.md containing AI-generated content will be voided.**

# Assumptions
What assumptions did you make about the task, if any?
- I assumed that using mock data for reviews was acceptable if live scraping failed, since Amazon pages may block automated live-scraping.

- I assumed the dashboard was required primarily to verify the backend functionality rather than showcasing frontend skills, so displaying the latest 20 reviews with only refresh action was sufficient.

# What you built
Explain what you built, your key decisions, and the trade-offs you made.
Built a next.js application, with PostgreSQL using prisma and REST APIs, a sync flow which fetches reviews, parses them, removes duplicates and stores them and shows on the dashboard.

- Trade-offs: Used mock data as a fallback when live scraping fails, prioritizing reliability over live data availability.
Kept the dashboard minimal, gave only a refresh action to fetch new reviews.

# Tools & tech stack
What tools and technologies did you use to build this?
- Next.js
- React
- TypeScript
- PostgreSQL with Prisma
- Tailwind CSS
- Playwright
- Docker

# AI tools used
Which AI tools did you use, and for which parts of the work? what models did you use?
- ChatGPT: Helped me to understand the problem statement correclty and find any missing requirements.
- Cursor: Assisted in building the frontend dashboard and for resolving the live scraping issue caused by Playwright script, and building basic strycture.
- claude: To check if the implemented code is correct for playwright.

# Representative prompts
Share 3–5 of your most useful prompts, and briefly explain what each one accomplished.
- please go through these points(task.md) and correct me if I am missing anything(Pasted all the things I understood by reading task.md file).
- "How to parse Amazon review HTML and handle live scraping.": This suggested me to use playwright script as direct parsing amazon review HTML might be blocked by Amazon.
- "How to avoid duplicate inserts with Prisma.": Suggested prisma upsert
- "Please fix the issue where on calling amazon reviews, playwright is failing to live-scarpe and sending mock-data only."

# Catching AI mistakes
Where did AI get something wrong, and how did you catch and correct it?
- I also discovered that reviews were still being fetched from mock data even after setting USE_MOCK_DATA to false in env, and corrected that behavior.
- While introducing playwright, refresh reviews button was triggering /reviews api only when the USE_MOCK_DATA was true, fixed this issue.

# AI reliance & cost (optional)
Roughly how heavily did you rely on AI? How many tokens did you spend? If you used the API directly and tracked token usage or cost, share it here.
- I used AI to a moderate extent throughout the project, but I did not track token usage or API costs.