## Running the Project

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/review-dashboard.git
cd review-dashboard
```

---

### 2. Install dependencies

```bash
npm install
```

---

### 3. Create a PostgreSQL database

Create a PostgreSQL database named `reviews`.

For example, using the PostgreSQL CLI:

```sql
CREATE DATABASE reviews;
```

---

### 4. Configure environment variables

Create a `.env` file in the project root and add your database connection:

```env
DATABASE_URL="postgresql://postgres:1234@localhost:5432/reviews"
```

Replace `1234` with your PostgreSQL password if it is different.

---

### 5. Generate the Prisma Client

```bash
npx prisma generate
```

---

### 6. Create the database schema

```bash
npx prisma db push
```

---

### 7. Log in to Amazon (first run only)

The scraper uses a persistent Playwright browser profile.

Before fetching reviews for the first time:

```bash
npx playwright codegen https://www.amazon.in
```

Log in to your Amazon account in the browser that opens and close the browser once the login is complete.

> **Note:** The `amazon-profile/` directory is intentionally excluded from the repository because it contains browser cookies and session data. Each user must create their own profile before scraping reviews.

---

### 8. Start the application

```bash
npm run dev
```

Open:

```
http://localhost:3000
```

---

### 9. Fetch Reviews

Click the **Fetch Reviews** button on the dashboard (or call the `/api/fetch` endpoint).

The scraper will collect reviews, store only new reviews in PostgreSQL, and the dashboard will automatically display the stored data.