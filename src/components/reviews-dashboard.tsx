"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, Inbox, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ReviewCard } from "@/components/review-card";
import type { ReviewListItem, Facets } from "@/db/queries";

interface ReviewsResponse {
  data: ReviewListItem[];
  meta: { total: number; returned: number };
}
interface FacetsResponse extends Facets {
  latestRun: {
    status: string;
    finishedAt: string | null;
    inserted: number;
    updated: number;
  } | null;
}

// shadcn Select can't hold an empty value, so "all" is the cleared sentinel.
const ALL = "all";
// URL params the dashboard understands as filters.
const FILTER_KEYS = ["rating", "productId", "country"] as const;

type ReviewsState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; data: ReviewListItem[]; total: number };

export function ReviewsDashboard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const key = searchParams.toString();

  const [reviews, setReviews] = useState<ReviewsState>({ status: "loading" });
  const [facets, setFacets] = useState<FacetsResponse | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshMsg, setRefreshMsg] = useState<string | null>(null);

  /* -------- load reviews whenever the filters (URL) change -------- */
  const loadReviews = useCallback(async () => {
    setReviews({ status: "loading" });
    try {
      const qs = new URLSearchParams();
      for (const k of FILTER_KEYS) {
        const v = searchParams.get(k);
        if (v) qs.set(k, v);
      }
      const res = await fetch(`/api/reviews?${qs.toString()}`, { cache: "no-store" });
      if (!res.ok) throw new Error(`API returned ${res.status}`);
      const json: ReviewsResponse = await res.json();
      setReviews({ status: "ready", data: json.data, total: json.meta.total });
    } catch (err) {
      setReviews({ status: "error", message: err instanceof Error ? err.message : "Unknown error" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const loadFacets = useCallback(async () => {
    try {
      const res = await fetch("/api/facets", { cache: "no-store" });
      if (res.ok) setFacets(await res.json());
    } catch {
      /* filters are best-effort; ignore */
    }
  }, []);

  useEffect(() => {
    // Intentional fetch-on-mount / on-filter-change; the loading state it sets
    // is the desired behaviour, not an accidental render loop.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadReviews();
  }, [loadReviews]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadFacets();
  }, [loadFacets]);

  /* -------- filter changes update the URL -------- */
  const setFilter = (name: string, value: string) => {
    const next = new URLSearchParams(searchParams.toString());
    if (value === ALL) next.delete(name);
    else next.set(name, value);
    router.replace(next.toString() ? `/?${next.toString()}` : "/", { scroll: false });
  };

  const clearFilters = () => router.replace("/", { scroll: false });
  const hasFilters = FILTER_KEYS.some((k) => searchParams.get(k));

  /* -------- refresh = trigger an ingest, then reload -------- */
  const refresh = async () => {
    setRefreshing(true);
    setRefreshMsg(null);
    try {
      const res = await fetch("/api/ingest", { method: "POST" });
      const report = await res.json();
      if (!res.ok && res.status !== 207) throw new Error(report.error ?? `Ingest failed (${res.status})`);
      setRefreshMsg(
        `${report.status}: +${report.inserted} new, ${report.updated} updated` +
          (report.errors?.length ? `, ${report.errors.length} failed` : "")
      );
      await Promise.all([loadReviews(), loadFacets()]);
    } catch (err) {
      setRefreshMsg(err instanceof Error ? err.message : "Refresh failed");
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* ---- toolbar ---- */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <FilterSelect
            label="Rating"
            value={searchParams.get("rating") ?? ALL}
            onChange={(v) => setFilter("rating", v)}
            options={[5, 4, 3, 2, 1].map((r) => ({ value: String(r), label: `${r} stars` }))}
          />
          <FilterSelect
            label="Product"
            value={searchParams.get("productId") ?? ALL}
            onChange={(v) => setFilter("productId", v)}
            options={(facets?.products ?? []).map((p) => ({ value: String(p.id), label: p.title }))}
          />
          <FilterSelect
            label="Country"
            value={searchParams.get("country") ?? ALL}
            onChange={(v) => setFilter("country", v)}
            options={(facets?.countries ?? []).map((c) => ({ value: c, label: c }))}
          />
          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              Clear
            </Button>
          )}
        </div>

        <div className="flex items-center gap-3">
          <LastRefreshed run={facets?.latestRun ?? null} />
          <Button size="sm" onClick={() => void refresh()} disabled={refreshing}>
            <RefreshCw className={refreshing ? "size-4 animate-spin" : "size-4"} aria-hidden />
            {refreshing ? "Refreshing…" : "Refresh"}
          </Button>
        </div>
      </div>

      {refreshMsg && <p className="text-xs text-muted-foreground">{refreshMsg}</p>}

      {/* ---- body ---- */}
      <ReviewsBody state={reviews} hasFilters={hasFilters} onRetry={() => void loadReviews()} />
    </div>
  );
}

function ReviewsBody({
  state,
  hasFilters,
  onRetry,
}: {
  state: ReviewsState;
  hasFilters: boolean;
  onRetry: () => void;
}) {
  if (state.status === "loading") return <LoadingGrid />;

  if (state.status === "error") {
    return (
      <EmptyState
        icon={<AlertCircle className="size-8 text-destructive" />}
        title="Couldn't load reviews"
        description={state.message}
        action={<Button onClick={onRetry}>Try again</Button>}
      />
    );
  }

  if (state.data.length === 0) {
    return hasFilters ? (
      <EmptyState
        icon={<Inbox className="size-8 text-muted-foreground" />}
        title="No reviews match these filters"
        description="Try clearing or changing the filters above."
      />
    ) : (
      <EmptyState
        icon={<Inbox className="size-8 text-muted-foreground" />}
        title="No reviews yet"
        description="The database is empty. Hit Refresh, or run an ingest to pull the latest reviews."
        action={<code className="rounded bg-muted px-2 py-1 text-sm">npm run ingest</code>}
      />
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Showing {state.data.length} of {state.total} reviews, newest first
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {state.data.map((review) => (
          <ReviewCard key={review.id} review={review} />
        ))}
      </div>
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v ?? ALL)}>
      <SelectTrigger size="sm" className="min-w-36">
        <SelectValue placeholder={label} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>All {label.toLowerCase()}s</SelectItem>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function LastRefreshed({ run }: { run: FacetsResponse["latestRun"] }) {
  if (!run?.finishedAt) return null;
  const when = new Date(run.finishedAt).toLocaleString("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  });
  return <span className="hidden text-xs text-muted-foreground sm:inline">Last refreshed {when}</span>;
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
