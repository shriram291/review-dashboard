import crypto from "crypto";

export interface Review {
  external_id: string;
  rating: number;
  title: string | null;
  body: string;
  author: string;
  review_date: Date;
  source_url: string;
}

const AMAZON_URLS = [
  "https://amzn.in/d/07vKnqI2",
  "https://amzn.in/d/01qnlA6F",
  "https://amzn.in/d/03eooMZA",
];

const REVIEW_POOL: Record<
  string,
  Omit<Review, "external_id" | "source_url">[]
> = {
  "https://amzn.in/d/07vKnqI2": [
    {
      author: "John Doe",
      rating: 5,
      title: "Great product!",
      body: "I have been using this for a week and it is amazing. Very accurate and easy to use.",
      review_date: new Date("2024-05-01T10:00:00Z"),
    },
    {
      author: "Jane Smith",
      rating: 4,
      title: "Works as advertised",
      body: "The setup was a bit tricky, but once it was up and running, it worked well.",
      review_date: new Date("2024-05-05T14:30:00Z"),
    },
    {
      author: "Alice Johnson",
      rating: 3,
      title: "Average quality",
      body: "Battery life could be better, but otherwise a solid device.",
      review_date: new Date("2024-05-10T09:15:00Z"),
    },
  ],
  "https://amzn.in/d/01qnlA6F": [
    {
      author: "Bob Brown",
      rating: 5,
      title: "Excellent cardiac monitor",
      body: "I bought this for my parents and they find it very helpful for tracking their heart health.",
      review_date: new Date("2024-05-12T11:20:00Z"),
    },
    {
      author: "Charlie Davis",
      rating: 2,
      title: "Not what I expected",
      body: "I had some issues with the sync, but customer support was very helpful.",
      review_date: new Date("2024-05-15T16:45:00Z"),
    },
  ],
  "https://amzn.in/d/03eooMZA": [
    {
      author: "Eve Wilson",
      rating: 5,
      title: "Life saver",
      body: "Highly recommend for anyone looking to monitor their ECG at home.",
      review_date: new Date("2024-05-18T08:00:00Z"),
    },
    {
      author: "Frank Miller",
      rating: 4,
      title: null,
      body: "The app is a bit slow sometimes, but the device itself is top-notch.",
      review_date: new Date("2024-05-20T13:10:00Z"),
    },
  ],
};

function generateHash(content: string): string {
  return crypto.createHash("md5").update(content).digest("hex");
}

async function simulateDelay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function fetchReviewsFromSource(url: string): Promise<Review[]> {
  if (Math.random() < 0.15) {
    throw new Error(`Failed to fetch from ${url}: Simulated Network Error`);
  }

  await simulateDelay(500 + Math.random() * 1500);

  const pool = REVIEW_POOL[url] || [];
  const reviews: Review[] = pool.map((item) => {
    const external_id = generateHash(
      `${url}-${item.author}-${item.review_date.toISOString()}-${item.title}-${item.body.substring(0, 50)}`,
    );
    return {
      ...item,
      external_id,
      source_url: url,
    };
  });

  if (Math.random() > 0.8) {
    const now = new Date();
    now.setSeconds(0, 0);

    const newReview = {
      author: "Dynamic User",
      rating: 4,
      title: "New Review Today",
      body: "This review was just pulled in a recent crawl.",
      review_date: now,
      source_url: url,
    };

    const external_id = generateHash(
      `${url}-${newReview.author}-${newReview.review_date.toISOString()}-${newReview.title}-${newReview.body.substring(0, 50)}`,
    );
    reviews.push({ ...newReview, external_id });
  }

  return reviews;
}

export async function syncAllReviews() {
  const results = {
    success: 0,
    failed: 0,
    added: 0,
    errors: [] as string[],
  };

  for (const url of AMAZON_URLS) {
    try {
      const reviews = await fetchReviewsFromSource(url);
      results.success++;
      results.added += reviews.length;
    } catch (error: unknown) {
      results.failed++;
      results.errors.push(
        error instanceof Error ? error.message : String(error),
      );
    }
  }

  return results;
}
