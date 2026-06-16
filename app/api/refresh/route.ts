import { NextResponse } from 'next/server';
import { fetchReviewsFromSource } from '@/fetcher/mock_fetcher';
import { query } from '@/lib/db';

const AMAZON_URLS = [
  'https://amzn.in/d/07vKnqI2',
  'https://amzn.in/d/01qnlA6F',
  'https://amzn.in/d/03eooMZA',
];

export async function POST() {
  const results = {
    total_processed: 0,
    newly_added: 0,
    failed_sources: 0,
    errors: [] as string[],
  };

  for (const url of AMAZON_URLS) {
    try {
      const reviews = await fetchReviewsFromSource(url);
      
      for (const review of reviews) {
        results.total_processed++;
        
        const insertResult = await query(
          `INSERT INTO reviews (external_id, rating, title, body, author, review_date, source_url)
           VALUES ($1, $2, $3, $4, $5, $6, $7)
           ON CONFLICT (external_id) DO NOTHING
           RETURNING id`,
          [
            review.external_id,
            review.rating,
            review.title,
            review.body,
            review.author,
            review.review_date,
            review.source_url,
          ]
        );

        if (insertResult.rowCount && insertResult.rowCount > 0) {
          results.newly_added++;
        }
      }
    } catch (error: unknown) {
      results.failed_sources++;
      results.errors.push(error instanceof Error ? error.message : String(error));
    }
  }

  const status = results.failed_sources === AMAZON_URLS.length ? 500 : 200;

  return NextResponse.json(results, { status });
}
