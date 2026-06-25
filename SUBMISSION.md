**Note: this file must be entirely hand-typed by you. Do not generate or edit it with any AI tool. Any SUBMISSION.md containing AI-generated content will be voided.**

# Assumptions
What assumptions did you make about the task, if any?
So the assumptions which I made while creating this project were:
1. First assumption wasThat, as we have to use inside the project the PostgreSQL, so I actually used supabase for this. 
2. Second assumption was that the Amazon pages may block the scraping and return inconsistent HTML output. 
3. Third assumption which I made was regarding the dashboard: the dashboard should remain usable enough for the end user such that even if the upstream fetching of the reviews fails, the user does see the output. 


# What you built
Explain what you built, your key decisions, and the trade-offs you made.
1. A Next.js app router dashboard that shows the latest 20 reviews. 
2. I used Prisma for talking to the SuperBase PostgreSQL.
3. I have used REST API endpoints as the interaction between the UI and the database. 
4. There is a refresh button on the UI which actually runs the ingestion and then it re-fetches the new reviews, making sure that it avoids the duplicate reviews with the help of Prisma's unique identifier. 
5. The review fields show: rating, title, author, date, source, or the product. 

# Decision Thinking:
1. Separated the Ingestion from the Display because the UI should be fast.
2. Stored the reviews first, then displayed the database data. 
3. Added a fallback path because we cannot rely upon the upstream sources, like Amazon, which can fail or block requests. 
4. Made simple UI 

# How i avoided duplication 
  - Every fetched review is normalized before saving.
  - If an external review id exists, use that as the strongest identity.
  - If not, create a stable hash from source, product URL, author, rating, title, body, and review date.
  - That hash is stored as dedupeKey.
  - PostgreSQL has a unique constraint on dedupeKey.
  - On refresh, duplicate inserts are skipped.
  - This means clicking refresh again does not create duplicate reviews.
  - New reviews still get inserted if their dedupe key is different.
# Tools & tech stack
What tools and technologies did you use to build this?
 - Next.js App Router
  - TypeScript
  - Tailwind CSS
  - shadcn/ui-style components
  - Prisma
  - Supabase PostgreSQL
  - REST API routes

# AI tools used
Which AI tools did you use, and for which parts of the work? what models did you use?
  I used Codex 5.5 ,Used it to plan the whole architecture, compared the trade-offs, and also first let the AI decide the implementation steps and then corrected where it went wrong. Also debugged the TypeScript and the Prisma issues which I got Also asking how to design the duplication part, Implementing the dashboard phase by phase and also making it use superbase PostgreSQL instead of local Docker PostgreSQL.
  So overall, I can say I use AI as a pair programmer for planning, implementation guidance, debunking, and also organizing files in a structure properly. The key decisions, like using BSD and the deduplication strategy, what all you do, all the prioritization of the functionalities, what needs to be done first, and the code requirements were handled by myself.
  

# Representative prompts
Share 3–5 of your most useful prompts, and briefly explain what each one accomplished.
 Act like a senior full-stack engineer helping me complete a 4-6 hour take-home assignment.

  Build a review dashboard for AliveCor products using Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui-style components, Prisma, and
  Supabase PostgreSQL.

  The app must fetch product reviews, store them in PostgreSQL, expose them through my own REST API, and display the latest 20 reviews newest first.
  The dashboard should read only from my API/database, not directly from Amazon.

  Focus on core requirements first:
  - review fields: rating, title/body, author, date, source
  - refresh button to fetch reviews
  - deduplication so repeated refreshes do not insert duplicates
  - stable `dedupeKey` with a PostgreSQL unique constraint
  - fallback sample data if Amazon is blocked or unparseable
  - clear README setup instructions
  - lint/build verification
  - clean incremental commits

  Do not write or edit SUBMISSION.md. Only help me understand what I should explain there: assumptions, key decisions, trade-offs, AI usage,
  mistakes caught, and future improvements.

# Catching AI mistakes
Where did AI get something wrong, and how did you catch and correct it?
I initially, like AI, was considering Docker, Looker, Postgres, but then I clarified, saying that we will use SuperVis PostgreSQL and that DPI use Also, Prisma v7 caused the schema configuration issue, so I pinned it, saying that we need to use v6. Also, there were things like it was again and again running into the loop for the Docker DB, but instead we used superbase. The Docker verification failed because Docker Desktop was not running.Also gave clear instructions on the first hand itself that you need not to touch the submission.md file 

