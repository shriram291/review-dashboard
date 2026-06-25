"use client";

import { useEffect, useMemo, useState } from "react";
import { RefreshCw, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Review = {
  id: string;
  rating: number;
  title?: string;
  body: string;
  author: string;
  date: string;
  source: string;
  sourceUrl: string;
  product: string;
  fetchedAt: string;
};

type RefreshResult = {
  totals: {
    fetchedCount: number;
    insertedCount: number;
    duplicateCount: number;
    failedCount: number;
    fallbackCount: number;
  };
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function ReviewsDashboard() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string>();
  const [refreshMessage, setRefreshMessage] = useState<string>();

  async function loadReviews() {
    const response = await fetch("/api/reviews?limit=20");

    if (!response.ok) {
      throw new Error("Could not load reviews");
    }

    const data = (await response.json()) as { reviews: Review[] };
    setReviews(data.reviews);
  }

  useEffect(() => {
    queueMicrotask(() => {
      loadReviews()
        .catch((loadError) => {
          setError(loadError instanceof Error ? loadError.message : "Unknown error");
        })
        .finally(() => setIsLoading(false));
    });
  }, []);

  async function refreshReviews() {
    setIsRefreshing(true);
    setError(undefined);
    setRefreshMessage(undefined);

    try {
      const response = await fetch("/api/reviews/refresh", { method: "POST" });
      const data = (await response.json()) as RefreshResult;

      if (!response.ok && response.status !== 207) {
        throw new Error("Refresh failed");
      }

      setRefreshMessage(
        `Fetched ${data.totals.fetchedCount}, inserted ${data.totals.insertedCount}, skipped ${data.totals.duplicateCount} duplicates.`,
      );
      await loadReviews();
    } catch (refreshError) {
      setError(
        refreshError instanceof Error ? refreshError.message : "Unknown refresh error",
      );
    } finally {
      setIsRefreshing(false);
    }
  }

  const averageRating = useMemo(() => {
    if (reviews.length === 0) {
      return "0.0";
    }

    const total = reviews.reduce((sum, review) => sum + review.rating, 0);
    return (total / reviews.length).toFixed(1);
  }, [reviews]);

  return (
    <main className="min-h-screen bg-zinc-50 text-zinc-950">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-4 border-b border-zinc-200 pb-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-medium text-zinc-500">AliveCor internal</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-normal">
              Review Dashboard
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-zinc-600">
              Latest stored customer reviews from configured product sources.
            </p>
          </div>
          <Button onClick={refreshReviews} disabled={isRefreshing}>
            <RefreshCw className={isRefreshing ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
            {isRefreshing ? "Refreshing" : "Refresh"}
          </Button>
        </header>

        <section className="grid gap-3 sm:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Reviews Shown</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-semibold">{reviews.length}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Average Rating</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-semibold">{averageRating}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Sources</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-semibold">
                {new Set(reviews.map((review) => review.sourceUrl)).size}
              </p>
            </CardContent>
          </Card>
        </section>

        {refreshMessage ? (
          <div className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            {refreshMessage}
          </div>
        ) : null}

        {error ? (
          <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
            {error}
          </div>
        ) : null}

        <section className="overflow-hidden rounded-lg border border-zinc-200 bg-white">
          <div className="border-b border-zinc-200 px-5 py-4">
            <h2 className="text-lg font-semibold">Latest 20 reviews</h2>
          </div>

          {isLoading ? (
            <div className="p-8 text-sm text-zinc-500">Loading reviews...</div>
          ) : reviews.length === 0 ? (
            <div className="p-8 text-sm text-zinc-500">
              No reviews are stored yet. Use refresh to ingest the configured sources.
            </div>
          ) : (
            <div className="divide-y divide-zinc-200">
              {reviews.map((review) => (
                <article
                  key={review.id}
                  className="grid gap-4 px-5 py-4 md:grid-cols-[120px_1fr_180px]"
                >
                  <div className="flex items-center gap-1 text-sm font-semibold">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    {review.rating.toFixed(1)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-medium">
                        {review.title || "Untitled review"}
                      </h3>
                      <Badge variant="secondary">{review.product}</Badge>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-zinc-700">{review.body}</p>
                    <p className="mt-2 text-xs text-zinc-500">
                      {review.author} - {formatDate(review.date)}
                    </p>
                  </div>
                  <div className="flex items-start justify-start md:justify-end">
                    <Badge variant="outline">{review.source}</Badge>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
