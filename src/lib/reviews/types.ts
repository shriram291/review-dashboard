export type RawReview = {
  source: string;
  sourceUrl: string;
  productUrl: string;
  externalId?: string;
  rating: number;
  title?: string;
  body: string;
  author: string;
  reviewDate: Date;
};

export type NormalizedReview = RawReview & {
  dedupeKey: string;
};

export type FetchResult = {
  reviews: RawReview[];
  usedFallback: boolean;
  error?: string;
};
