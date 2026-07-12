**Note: this file must be entirely hand-typed by you. Do not generate or edit it with any AI tool. Any SUBMISSION.md containing AI-generated content will be voided.**

# Assumptions
Assumed that Amazon India's aggressive anti-scraping protections (IP blocks, CAPTCHAs, 503s) would block direct scraper requests from standard host/container IPs. I assumed a production-ready application must be resilient, so I built a mock review fallback to ensure the database, UI, and AI pipelines could be tested and evaluated without being blocked.

# What you built
I built a full-stack review analytics dashboard using **Next.js 16**, **PostgreSQL**, and **LangGraph JS** with a **DeepSeek AI** agent for review analysis. The system ingests Amazon reviews (or generates mock reviews if blocked), processes them through a self-correcting sentiment and theme classification pipeline, and presents them in an interactive dashboard with filtering and analytics.

**Key decisions:**
- **Hybrid data flow**: Used Server Actions with `"use cache"` and on-demand revalidation for high-performance data fetching while maintaining API accessibility.
- **Resilient scraping**:
  - Implemented a fallback to mock reviews when direct scraping fails due to anti-bot protections.
  - Set unique constraints on the database to prevent duplicate review entries.
- **Self-correcting AI agent**:
  - Orchestrated a multi-step LangGraph workflow for sentiment classification, theme extraction, and tag validation.
  - Included a programmatic validator with a reflection loop that prompts the LLM to correct invalid tags before saving.
  -Graceful fallback: If the AI fails or the API key is missing, the system defaults to neutral sentiment and empty tags without crashing.

**Trade-offs:**
- **Sync vs Async**: Chose synchronous, blocking function calls in the Server Action for simplicity and predictable error handling, but added caching to maintain performance.
- **Cost optimization**: Used the DeepSeek API with conditional loading, ensuring the AI pipeline only runs when an API key is provided, keeping the application usable even without paid AI access.

# Tools & tech stack
- **Frontend/Backend:** Next.js 16 (App Router, Turbopack)
- **Database:** PostgreSQL (with Docker Compose)
- **AI Agents / Agentic AI:** LangGraph JS, ChatDeepSeek
- **Infrastructure:** Docker
- **ORM:** Drizzle ORM
- **Scraper:** Cheerio (with resilient mock fallback)
- **Styling & UI:** Tailwind CSS, Radix UI, shadcn/ui, Lucide Icons
- **Package Manager / Runtime:** Bun

# AI tools used
- **Development & Code Generation:** Used the **Antigravity** IDE agent (powered by Gemini) for pair programming, database schema architecture, Dockerization setup, and debugging.
- **In-App Agentic Pipeline:** Used **DeepSeek** (`deepseek-v4-flash`) via LangChain/LangGraph JS to execute the review classification workflow (sentiment analysis and theme tagging).


# Representative prompts
1. **Prompt:** *"Read the repository files and explain what the assignment requirements are."*
   * *What it did:* Analyzed the requirements and mapped out the initial foundation.
2. **Prompt:** *"Here is my previous code for reference. Use it to build the DeepSeek review analyzer agent with LangGraph."*
   * *What it did:* Implemented the self-correcting sentiment classification and theme tagger.
3. **Prompt:** *"Dockerize the app and database. If the DeepSeek key is missing, bypass the AI analysis instead of crashing."*
   * *What it did:* Created the Docker Compose stack and added the API key safety guard.

# Catching AI mistakes
* **Next.js 16 Caching & Actions:** The AI initially used outdated caching patterns. I corrected this by referencing my past GitHub projects to implement the new Next.js 16 `"use cache"` and tag revalidation APIs.
* **Drizzle ORM Setup:** The AI generated invalid database query connections. I resolved this by referencing my previous Drizzle templates.
* **Docker Configuration:** The AI suggested outdated package and runtime versions in the Dockerfile. I corrected it to use `bun:latest` and Postgres `18-alpine` to match my local system setup.

# AI reliance & cost (optional)
* **IDE Assistant Usage:** I did not track exact token usage, but I completed the session with 47% of my 5-hour IDE assistant quota remaining.
* **Developer Direction:** I handled the initial project setup and actively guided the AI on the architectural structure and coding patterns I wanted to follow.
* **API Cost Mitigation:** Although DeepSeek is highly cost-effective, running recursive agentic loops on every refresh can still generate unnecessary token consumption. I optimized the code to skip analysis on duplicate reviews and added a fallback toggle to run the application without paid API keys.

