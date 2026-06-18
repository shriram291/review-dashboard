import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

interface SeedReview {
  title: string;
  body: string;
  rating: number;
  author: string;
  reviewDate: Date;
  source: string;
  productName: string;
}

const PRODUCTS = [
  {
    name: "KardiaMobile Card",
    source: "https://amzn.in/d/07vKnqI2",
  },
  {
    name: "KardiaMobile 6L",
    source: "https://amzn.in/d/01qnlA6F",
  },
  {
    name: "KardiaMobile Personal EKG",
    source: "https://amzn.in/d/03eooMZA",
  },
];

const REVIEW_TEMPLATES: {
  rating: number;
  titles: string[];
  bodies: string[];
}[] = [
  {
    rating: 5,
    titles: [
      "Life-saving device!",
      "Best health investment ever",
      "Caught my AFib early",
      "Doctor recommended, glad I bought it",
      "Incredible accuracy for a portable EKG",
      "Worth every penny",
      "Easy to use and very accurate",
      "Game changer for heart monitoring",
      "Detected what my Apple Watch missed",
      "Perfect for peace of mind",
    ],
    bodies: [
      "I've been using this for three months now and it has been incredibly accurate compared to my cardiologist's readings. The app syncs perfectly and my doctor can review my EKGs remotely. Highly recommend for anyone with heart concerns.",
      "After having palpitations for weeks, this device caught atrial fibrillation that my regular check-ups missed. My cardiologist confirmed the reading and started treatment immediately. This device literally saved my life.",
      "Setup took less than 5 minutes. The readings are clear and the app provides detailed analysis. I share reports with my doctor every month. The build quality is excellent too.",
      "My cardiologist recommended this after my first AFib episode. The convenience of taking an EKG anytime I feel symptoms is invaluable. The AI detection is surprisingly accurate.",
      "I compared readings with my hospital's 12-lead EKG and the results were remarkably close. For a consumer device, the accuracy is outstanding. Battery lasts forever too.",
      "Been monitoring my heart rhythm daily for six months. The app keeps a great history and the PDF reports are professional enough for my doctor. No connectivity issues at all.",
      "Purchased for my elderly father who has heart issues. He finds it very easy to use and we can monitor his readings from our phones. The setup was straightforward even for him.",
      "As a nurse, I was skeptical about consumer EKG devices. After testing this against clinical equipment, I'm impressed. It picks up AFib, bradycardia, and tachycardia reliably.",
    ],
  },
  {
    rating: 4,
    titles: [
      "Good device, minor app issues",
      "Solid EKG monitor with room to improve",
      "Works great, app could be better",
      "Reliable readings, occasional sync delays",
      "Very good for the price",
      "Does what it promises",
      "Happy with purchase overall",
      "Good accuracy, takes practice",
    ],
    bodies: [
      "The device itself is excellent and gives consistent readings. My only complaint is the app sometimes takes a moment to sync via Bluetooth. Once connected though, everything works smoothly.",
      "Accuracy is good and my doctor is happy with the reports. Took me a few tries to get the technique right for clean readings. The tutorial videos helped a lot.",
      "Four stars because the device hardware is top-notch but the app UI could use some polish. Sometimes the history screen loads slowly. The actual EKG functionality is spot on.",
      "Great for daily monitoring. The readings match what I get at the doctor's office. I wish the app had better export options though. PDF reports are fine but I'd like CSV too.",
      "Solid device that does what it says. Battery life is impressive. The only issue I've had is occasional false 'unreadable' results when my hands are cold or dry.",
      "My doctor was able to see a pattern in my heart rhythm that only showed up intermittently. Without this device, we might have missed it. App needs a dark mode though.",
    ],
  },
  {
    rating: 3,
    titles: [
      "Decent but has quirks",
      "Mixed feelings about this",
      "Works but not always reliable",
      "Good concept, execution needs work",
      "Okay for basic monitoring",
    ],
    bodies: [
      "The device works about 80% of the time for me. Sometimes I get 'unreadable' results even when I'm sitting still with clean dry hands. When it does work, the readings seem accurate.",
      "Took a while to figure out the right finger placement for consistent readings. The app crashes occasionally on my Android phone. When everything cooperates, the EKG data is useful.",
      "The hardware feels premium but the software experience lets it down. App updates sometimes break the Bluetooth connection. Support was helpful but it shouldn't need that much troubleshooting.",
      "It's fine for what it is. Don't expect hospital-grade results every time. I'd say about 7 out of 10 readings are clean and usable. Good for general monitoring, not for diagnosis.",
      "Middle of the road experience. The device quality is nice and readings are usually good. But the subscription for advanced features feels like nickel-and-diming after paying full price for the hardware.",
    ],
  },
  {
    rating: 2,
    titles: [
      "Connectivity problems persist",
      "Disappointing experience",
      "Struggles with Bluetooth",
      "Not as reliable as expected",
    ],
    bodies: [
      "I've had constant Bluetooth connectivity issues with my Samsung phone. The device disconnects mid-reading frequently. I've tried all the troubleshooting steps and it's still unreliable.",
      "The readings are inconsistent. I'll take three EKGs in a row and get different results each time. Hard to trust the data when there's that much variation. Expected better for the price.",
      "Setup was frustrating. Took multiple attempts to pair with my phone. The app keeps asking me to sign in again. When I can actually get a reading, the quality seems okay, but the process is too painful.",
      "Worked fine for the first month, then started giving 'unclassified' readings almost every time. Customer support suggested cleaning the electrodes, which helped temporarily. Not worth the premium price tag.",
    ],
  },
  {
    rating: 1,
    titles: [
      "Complete waste of money",
      "Does not work with my phone",
      "Returned immediately",
      "Unreliable and frustrating",
    ],
    bodies: [
      "Cannot get this to connect to my phone at all. Tried on two different Android devices. The app just spins and never finds the device. Returning it.",
      "After the latest app update, the device stopped working entirely. It just shows an error screen. Spent an hour with customer support and they had no solution. Very disappointed.",
      "The device arrived with a scratched sensor pad and wouldn't power on. Replacement took two weeks to arrive and had the same connectivity issues others have mentioned. Going back to my doctor's office for EKGs.",
      "I'm a tech-savvy person and I could not get consistent readings from this device. Every other attempt results in an error. For the price they charge, this is unacceptable quality control.",
    ],
  },
];

const AUTHORS = [
  "Rajesh K.", "Priya M.", "Amit S.", "Sunita P.", "Vikram R.",
  "Deepika L.", "Arjun T.", "Meera N.", "Suresh B.", "Kavitha D.",
  "Ravi Kumar", "Anjali S.", "Mohan P.", "Lakshmi R.", "Sanjay G.",
  "Neha W.", "Arun V.", "Pooja T.", "Karthik M.", "Divya K.",
  "Ramesh J.", "Swati B.", "Venkat S.", "Anita R.", "Prakash N.",
  "Shweta M.", "Ganesh H.", "Rekha P.", "Manoj K.", "Sneha D.",
  "Ashok T.", "Padma V.", "Vijay L.", "Usha S.", "Raghav M.",
  "HealthyHeart42", "EKGUser2024", "HeartWatch_Dad", "CardiacCareMom",
  "TechDoc_Reviews", "SeniorFitPro", "NurseReviewer", "AFibWarrior",
  "PulseChecker99", "DrRecommended",
];

function randomDate(monthsBack: number): Date {
  const now = new Date();
  const start = new Date(now);
  start.setMonth(start.getMonth() - monthsBack);
  const diff = now.getTime() - start.getTime();
  return new Date(start.getTime() + Math.random() * diff);
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateReviews(): SeedReview[] {
  const reviews: SeedReview[] = [];
  const usedCombos = new Set<string>();

  // Rating distribution: ~40% 5-star, ~25% 4-star, ~15% 3-star, ~10% 2-star, ~10% 1-star
  const ratingWeights = [
    { rating: 5, count: 40 },
    { rating: 4, count: 25 },
    { rating: 3, count: 15 },
    { rating: 2, count: 10 },
    { rating: 1, count: 10 },
  ];

  for (const { rating, count } of ratingWeights) {
    const template = REVIEW_TEMPLATES.find((t) => t.rating === rating)!;

    for (let i = 0; i < count; i++) {
      const product = pickRandom(PRODUCTS);
      const author = pickRandom(AUTHORS);
      const reviewDate = randomDate(6);

      const comboKey = `${author}-${reviewDate.toISOString().split("T")[0]}-${product.name}`;
      if (usedCombos.has(comboKey)) continue;
      usedCombos.add(comboKey);

      reviews.push({
        title: pickRandom(template.titles),
        body: pickRandom(template.bodies),
        rating,
        author,
        reviewDate,
        source: product.source,
        productName: product.name,
      });
    }
  }

  return reviews;
}

async function main() {
  console.log("Seeding database...");

  const existingCount = await prisma.review.count();
  if (existingCount > 0) {
    console.log(
      `Database already has ${existingCount} reviews. Skipping seed.`
    );
    return;
  }

  const reviews = generateReviews();

  const result = await prisma.review.createMany({
    data: reviews,
    skipDuplicates: true,
  });

  console.log(`Seeded ${result.count} reviews successfully.`);
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
