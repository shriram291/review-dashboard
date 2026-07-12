"use client";

import { RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { ReviewCard, type ReviewItem } from "@/components/review-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ReviewsResponse {
  data: ReviewItem[];
  count: number;
}

interface SyncResponse {
  status: string;
  message: string;
  fetchedCount: number;
  newCount: number;
  warnings: string[];
  usedMock: boolean;
}

export function ReviewDashboard() {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadReviews = useCallback(async () => {
    setError(null);
    try {
      const response = await fetch("/api/reviews", { cache: "no-store" });
      if (!response.ok) {
        throw new Error("Failed to load reviews from API");
      }
      const payload = (await response.json()) as ReviewsResponse;
      setReviews(payload.data);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadReviews();
  }, [loadReviews]);

  const handleSync = async () => {
    setSyncing(true);
    setError(null);

    try {
      const response = await fetch("/api/reviews/sync", { method: "POST" });
      const payload = (await response.json()) as SyncResponse & {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(payload.error ?? payload.message ?? "Sync failed");
      }
      await loadReviews();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Sync failed";
      setError(message);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">
            Latest Reviews
          </h2>
          <p className="text-sm text-muted-foreground">
            Showing the 20 most recent reviews from Amazon.
          </p>
        </div>
        <Button onClick={handleSync} disabled={syncing}>
          <RefreshCw className={syncing ? "animate-spin" : ""} />
          {syncing ? "Syncing..." : "Refresh reviews"}
        </Button>
      </div>

      {error ? (
        <Card className="border-destructive/40 bg-destructive/5">
          <CardContent className="p-4 text-sm text-destructive">{error}</CardContent>
        </Card>
      ) : null}

      {loading ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Loading reviews...</CardTitle>
          </CardHeader>
        </Card>
      ) : reviews.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">No reviews yet</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Click &quot;Refresh reviews&quot; to fetch and store reviews in the
            database.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {reviews.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>
      )}
    </div>
  );
}
