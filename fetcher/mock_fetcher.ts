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
      review_date: new Date("2024-06-01T10:00:00Z"),
    },
    {
      author: "Jane Smith",
      rating: 4,
      title: "Works as advertised",
      body: "The setup was a bit tricky, but once it was up and running, it worked well.",
      review_date: new Date("2024-06-05T14:30:00Z"),
    },
    {
      author: "Alice Johnson",
      rating: 3,
      title: "Average quality",
      body: "Battery life could be better, but otherwise a solid device.",
      review_date: new Date("2024-05-10T09:15:00Z"),
    },
    {
      author: "Michael Scott",
      rating: 5,
      title: "Regional Manager Approved",
      body: "I feel much safer having this in the office. Very easy to use during meetings.",
      review_date: new Date("2024-06-10T11:00:00Z"),
    },
    {
      author: "Pam Beesly",
      rating: 4,
      title: "Clear and simple",
      body: "The app interface is very intuitive. The charts are easy to read.",
      review_date: new Date("2024-06-12T09:30:00Z"),
    },
    {
      author: "Jim Halpert",
      rating: 5,
      title: "Fast results",
      body: "Takes a reading in just 30 seconds. Perfect for a busy schedule.",
      review_date: new Date("2024-06-15T16:20:00Z"),
    },
    {
      author: "Dwight Schrute",
      rating: 5,
      title: "Superior Technology",
      body: "Calculated my heart rate with extreme precision. Essential for survival.",
      review_date: new Date("2024-06-17T08:00:00Z"),
    },
    {
      author: "Angela Martin",
      rating: 2,
      title: "Too loud",
      body: "The beeping is quite distracting for my cats. Otherwise fine.",
      review_date: new Date("2024-05-20T10:00:00Z"),
    },
    {
      author: "Kevin Malone",
      rating: 5,
      title: "Good",
      body: "It works good. I like it. Very small.",
      review_date: new Date("2024-06-18T12:00:00Z"),
    },
    {
      author: "Oscar Martinez",
      rating: 4,
      title: "Technically sound",
      body: "Actually, the data sync is quite robust compared to competitors.",
      review_date: new Date("2024-06-19T14:45:00Z"),
    },
  ],
  "https://amzn.in/d/01qnlA6F": [
    {
      author: "Bob Brown",
      rating: 5,
      title: "Excellent cardiac monitor",
      body: "I bought this for my parents and they find it very helpful for tracking their heart health.",
      review_date: new Date("2024-06-12T11:20:00Z"),
    },
    {
      author: "Charlie Davis",
      rating: 2,
      title: "Not what I expected",
      body: "I had some issues with the sync, but customer support was very helpful.",
      review_date: new Date("2024-05-15T16:45:00Z"),
    },
    {
      author: "David Wallace",
      rating: 5,
      title: "Great for the family",
      body: "Peace of mind is priceless. This device provides exactly that.",
      review_date: new Date("2024-06-08T10:00:00Z"),
    },
    {
      author: "Jan Levinson",
      rating: 3,
      title: "It's okay",
      body: "Functionality is fine, but I expected a more premium feel for the price.",
      review_date: new Date("2024-06-02T13:20:00Z"),
    },
    {
      author: "Ryan Howard",
      rating: 1,
      title: "Needs more cloud",
      body: "Why isn't this integrated with more social platforms? Disappointed.",
      review_date: new Date("2024-05-25T09:00:00Z"),
    },
    {
      author: "Kelly Kapoor",
      rating: 5,
      title: "OMG AMAZING",
      body: "It is so cute and small and I love checking my heart rate after I talk to my crush!",
      review_date: new Date("2024-06-14T15:00:00Z"),
    },
    {
      author: "Toby Flenderson",
      rating: 3,
      title: "Reliable enough",
      body: "It does what it says. No more, no less.",
      review_date: new Date("2024-05-30T11:00:00Z"),
    },
    {
      author: "Stanley Hudson",
      rating: 4,
      title: "Does its job",
      body: "I use it once a day. It hasn't failed me yet. Now leave me alone.",
      review_date: new Date("2024-06-16T17:00:00Z"),
    },
    {
      author: "Phyllis Vance",
      rating: 5,
      title: "So easy",
      body: "Bob bought this for me and it's so simple to use even when I'm knitting.",
      review_date: new Date("2024-06-11T14:00:00Z"),
    },
    {
      author: "Meredith Palmer",
      rating: 4,
      title: "Survived a drop",
      body: "Dropped it on the floor and it still works. Tough little thing.",
      review_date: new Date("2024-06-07T12:00:00Z"),
    },
  ],
  "https://amzn.in/d/03eooMZA": [
    {
      author: "Eve Wilson",
      rating: 5,
      title: "Life saver",
      body: "Highly recommend for anyone looking to monitor their ECG at home.",
      review_date: new Date("2024-06-18T08:00:00Z"),
    },
    {
      author: "Frank Miller",
      rating: 4,
      title: null,
      body: "The app is a bit slow sometimes, but the device itself is top-notch.",
      review_date: new Date("2024-06-20T13:10:00Z"),
    },
    {
      author: "Creed Bratton",
      rating: 5,
      title: "Cool beans",
      body: "I don't know what it does but the lights are pretty.",
      review_date: new Date("2024-06-21T10:00:00Z"),
    },
    {
      author: "Gabe Lewis",
      rating: 4,
      title: "Efficient",
      body: "The data compression on the ECG files is actually quite impressive.",
      review_date: new Date("2024-06-13T09:00:00Z"),
    },
    {
      author: "Erin Hannon",
      rating: 5,
      title: "So happy!",
      body: "It's like a little doctor in my pocket! I love it so much.",
      review_date: new Date("2024-06-15T11:30:00Z"),
    },
    {
      author: "Andy Bernard",
      rating: 5,
      title: "The Nard Dog approves",
      body: "Great for monitoring my heart rate after a strenuous a cappella practice.",
      review_date: new Date("2024-06-16T14:45:00Z"),
    },
    {
      author: "Robert California",
      rating: 4,
      title: "Intense",
      body: "There is only sex. Everything is sex. This device understands the rhythm of the heart.",
      review_date: new Date("2024-06-17T20:00:00Z"),
    },
    {
      author: "Nellie Bertram",
      rating: 5,
      title: "Brilliant",
      body: "Simply marvelous. I can check my heart rate even when I'm eating a taco.",
      review_date: new Date("2024-06-18T16:00:00Z"),
    },
    {
      author: "Clark Green",
      rating: 4,
      title: "Solid",
      body: "Does the job. Sync is fast.",
      review_date: new Date("2024-06-19T10:00:00Z"),
    },
    {
      author: "Pete Miller",
      rating: 4,
      title: "Reliable",
      body: "I've been using it for a month and it's very consistent.",
      review_date: new Date("2024-06-20T09:00:00Z"),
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
