"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle, Inbox, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ReviewCard } from "@/components/review-card";
import type { ReviewListItem } from "@/db/queries";

interface ReviewsResponse {
  data: ReviewListItem[];
  meta: { total: number; limit: number; offset: number; returned: number };
}

type State =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; data: ReviewListItem[]; total: number };

export function ReviewsDashboard() {
  const [state, setState] = useState<State>({ status: "loading" });

  const load = useCallback(async () => {
    setState({ status: "loading" });
    try {
      // The dashboard reads ONLY from our REST API — never the DB or the
      // upstream source directly.
      const res = await fetch("/api/reviews", { cache: "no-store" });
      if (!res.ok) throw new Error(`API returned ${res.status}`);
      const json: ReviewsResponse = await res.json();
      setState({ status: "ready", data: json.data, total: json.meta.total });
    } catch (err) {
      setState({ status: "error", message: err instanceof Error ? err.message : "Unknown error" });
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (state.status === "loading") return <LoadingGrid />;

  if (state.status === "error") {
    return (
      <EmptyState
        icon={<AlertCircle className="size-8 text-destructive" />}
        title="Couldn't load reviews"
        description={state.message}
        action={<Button onClick={() => void load()}>Try again</Button>}
      />
    );
  }

  if (state.data.length === 0) {
    return (
      <EmptyState
        icon={<Inbox className="size-8 text-muted-foreground" />}
        title="No reviews yet"
        description="The database is empty. Run an ingest to pull the latest reviews."
        action={
          <code className="rounded bg-muted px-2 py-1 text-sm">npm run ingest</code>
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing latest {state.data.length} of {state.total} reviews
        </p>
        <Button variant="outline" size="sm" onClick={() => void load()}>
          <RefreshCw className="size-4" aria-hidden />
          Reload
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {state.data.map((review) => (
          <ReviewCard key={review.id} review={review} />
        ))}
      </div>
    </div>
  );
}

function LoadingGrid() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }, (_, i) => (
        <Card key={i}>
          <CardHeader className="gap-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-5 w-3/4" />
          </CardHeader>
          <CardContent className="space-y-2">
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-2/3" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed py-20 text-center">
      {icon}
      <div className="space-y-1">
        <h3 className="font-semibold">{title}</h3>
        <p className="max-w-sm text-sm text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  );
}
