"use client";

import { useReviews } from "@/hooks/use-reviews";
import { ReviewCard } from "@/components/review-card";
import { SkeletonCard } from "@/components/skeleton-card";
import { AnalyzeButton } from "@/components/analyze-button";
import { AlertCircle, Inbox } from "lucide-react";
import { toast } from "sonner";
import { useEffect } from "react";

export function ReviewGrid() {
  const {
    reviews,
    isLoading,
    isLoadingMore,
    error,
    hasMore,
    total,
    refetch,
    sentinelRef,
  } = useReviews();

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="h-6 w-48 animate-pulse rounded bg-muted" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (error && reviews.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20 text-muted-foreground">
        <AlertCircle className="h-12 w-12" />
        <p className="text-lg font-medium">Failed to load reviews</p>
        <p className="text-sm">{error}</p>
        <button
          onClick={refetch}
          className="text-sm underline underline-offset-4 hover:text-foreground"
        >
          Try again
        </button>
      </div>
    );
  }

  if (reviews.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20 text-muted-foreground">
        <Inbox className="h-12 w-12" />
        <p className="text-lg font-medium">No reviews yet</p>
        <p className="text-sm">
          Run the seed script to populate the database with sample reviews.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {reviews.length} of {total} reviews
        </p>
        <AnalyzeButton onComplete={refetch} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {reviews.map((review) => (
          <ReviewCard key={review.id} review={review} />
        ))}
      </div>

      {/* Infinite scroll sentinel */}
      {hasMore && (
        <div ref={sentinelRef} className="py-4">
          {isLoadingMore && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }, (_, i) => (
                <SkeletonCard key={`loading-${i}`} />
              ))}
            </div>
          )}
        </div>
      )}

      {!hasMore && reviews.length > 0 && (
        <p className="py-8 text-center text-sm text-muted-foreground">
          You've reached the end of all reviews.
        </p>
      )}
    </div>
  );
}
