import type { ProductSourceConfig } from "./sources";
import type { RawReview } from "./types";

const bodies = [
  {
    rating: 5,
    title: "Helpful for quick ECG checks",
    body: "The device is easy to keep at home and the app makes it simple to capture a reading when symptoms happen.",
    author: "Verified buyer",
    daysAgo: 2,
  },
  {
    rating: 4,
    title: "Good device, setup took time",
    body: "Readings look useful once configured, but pairing and account setup could be clearer for less technical users.",
    author: "Amit",
    daysAgo: 5,
  },
  {
    rating: 3,
    title: "Works but app flow needs polish",
    body: "The ECG capture works, although the app sometimes asks me to repeat steps before saving the result.",
    author: "Priya",
    daysAgo: 8,
  },
  {
    rating: 4,
    title: "Portable and reassuring",
    body: "Small enough to carry and useful during travel. I would like better explanations after each reading.",
    author: "R. Menon",
    daysAgo: 13,
  },
  {
    rating: 2,
    title: "Inconsistent first attempts",
    body: "It took several tries to get a clean reading. Better guidance on finger placement would help.",
    author: "Customer",
    daysAgo: 17,
  },
];

export function sampleReviewsForSource(source: ProductSourceConfig): RawReview[] {
  const now = new Date();

  return bodies.map((review, index) => {
    const reviewDate = new Date(now);
    reviewDate.setDate(now.getDate() - review.daysAgo - index);

    return {
      source: source.source,
      sourceUrl: source.url,
      productUrl: source.url,
      externalId: `sample-${source.url.split("/").at(-1)}-${index}`,
      rating: review.rating,
      title: review.title,
      body: `${review.body} Product: ${source.name}.`,
      author: review.author,
      reviewDate,
    };
  });
}
