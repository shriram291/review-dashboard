**Note: this file must be entirely hand-typed by you. Do not generate or edit it with any AI tool. Any SUBMISSION.md containing AI-generated content will be voided.**

# Assumptions

What assumptions did you make about the task, if any?
I assumed that the review data coming from the sources contain consistent structure with fields like title, author, date, review_date , source_url and body.
I used the mock fetcher instead of the amazon scraping . The mock fetcher also simulates the realistic delay,failure and fixed data.

# What you built

Explain what you built, your key decisions, and the trade-offs you made.
Built a review dashboard using Next.js (App Router) that displays the reviews and manages review data fetched from a backend API connected to a PostgreSQL database.
Here I am not using the Prisma ORM as want to keep it simple .

Features Built:

A dashboard UI to display reviews
A sync mechanism to fetch and store new reviews
Deduplication of reviews to avoid storing duplicates
A refresh button to manually trigger data sync

# Tools & tech stack

What tools and technologies did you use to build this?
Next.js (App Router) – for building the frontend and app structure
Next.js API Routes – for handling backend logic and REST APIs
Tailwind CSS & shadcn/ui - for styling and ready made component respectively
PostgreSQL - database
Docker / Docker Compose - for local DB setup

# AI tools used

Which AI tools did you use, and for which parts of the work? what models did you use?
I used ChatGPT to create this project.
I used the AI mainly for the UI and Deduplication Logic.
Modals used: ChatGPT (GPT-based model - Free Tier)

# Representative prompts

Share 3–5 of your most useful prompts, and briefly explain what each one accomplished.
How to implement deduplication logic?
This - Helped in designing hash-based external_id logic.
How to structure this project?
This - Helped me in starting very fast and in right direction.
How to handle loading and error states and improve the UI ?
This - Helped me in improving UI/UX .
How to simulate network latency and failures in a mock API?
→ Used to make fetcher behavior more realistic.

# Catching AI mistakes

Where did AI get something wrong, and how did you catch and correct it?
Some initial suggestions were not fully aligned like
First - any types in error handling, but I replaced them with proper TypeScript types (unknown) for better safety.

Second - Deduplication logic was not working correctly. The mock fetcher was generating a random review_date on every request, which caused the external_id to change every time. Because of this, duplicates were never actually detected.

I fixed this by making the mock data fixed per source. Now each source returns a stable set of predefined reviews, which allows deduplication to work properly.

The network delay (500–2000ms) and failure rate (15–20%) were kept unchanged to still simulate real-world API behavior.

I tested the fix by clearing the database and hitting the refresh btn multiple times from ui like the first run added/inserts the data, and the next runs do not add duplicates, confirming that deduplication is working correctly.

# AI reliance & cost (optional)

Roughly how heavily did you rely on AI? How many tokens did you spend? If you used the API directly and tracked token usage or cost, share it here.
I used AI moderately throughout the project to understand concepts, debug issues, and get implementation guidance.

I did not use the API directly and did not track token usage or cost.
