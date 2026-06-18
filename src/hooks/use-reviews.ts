"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface Review {
  id: string;
  title: string;
  body: string;
  rating: number;
  author: string;
  reviewDate: string;
  source: string;
  productName: string;
  sentiment: string | null;
  createdAt: string;
  updatedAt: string;
}

interface ReviewsResponse {
  reviews: Review[];
  nextCursor: string | null;
  total: number;
}

interface UseReviewsReturn {
  reviews: Review[];
  isLoading: boolean;
  isLoadingMore: boolean;
  error: string | null;
  hasMore: boolean;
  total: number;
  loadMore: () => void;
  refetch: () => void;
  sentinelRef: (node: HTMLDivElement | null) => void;
}

export function useReviews(): UseReviewsReturn {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [total, setTotal] = useState(0);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadingRef = useRef(false);

  const fetchReviews = useCallback(
    async (cursorParam?: string | null, isRefetch = false) => {
      if (loadingRef.current) return;
      loadingRef.current = true;

      if (isRefetch) {
        setIsLoading(true);
      } else if (cursorParam) {
        setIsLoadingMore(true);
      }

      try {
        const params = new URLSearchParams({ limit: "20" });
        if (cursorParam) params.set("cursor", cursorParam);

        const res = await fetch(`/api/v1/reviews?${params}`);
        if (!res.ok) {
          const data = await res.json().catch(() => null);
          throw new Error(data?.error || `HTTP ${res.status}`);
        }

        const data: ReviewsResponse = await res.json();

        if (isRefetch) {
          setReviews(data.reviews);
        } else {
          setReviews((prev) => [...prev, ...data.reviews]);
        }

        setCursor(data.nextCursor);
        setHasMore(data.nextCursor !== null);
        setTotal(data.total);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load reviews");
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
        loadingRef.current = false;
      }
    },
    []
  );

  useEffect(() => {
    fetchReviews(null, true);
  }, [fetchReviews]);

  const loadMore = useCallback(() => {
    if (hasMore && cursor && !loadingRef.current) {
      fetchReviews(cursor);
    }
  }, [cursor, hasMore, fetchReviews]);

  const refetch = useCallback(() => {
    setCursor(null);
    setHasMore(true);
    fetchReviews(null, true);
  }, [fetchReviews]);

  const sentinelRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }

      if (!node) return;

      observerRef.current = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting && hasMore && !loadingRef.current) {
            loadMore();
          }
        },
        { rootMargin: "200px" }
      );

      observerRef.current.observe(node);
    },
    [hasMore, loadMore]
  );

  return {
    reviews,
    isLoading,
    isLoadingMore,
    error,
    hasMore,
    total,
    loadMore,
    refetch,
    sentinelRef,
  };
}
