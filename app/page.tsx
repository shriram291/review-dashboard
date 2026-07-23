import Navbar from "@/components/Navbar";
import StatsCard from "@/components/StatsCard";
import FetchButton from "@/components/FetchButton";
import RatingChart from "@/components/RatingChart";
import RecentReviews from "@/components/RecentReviews";
import SentimentStrip from "@/components/SentimentStrip";
import { MessageSquare, Star, TrendingUp, Store } from "lucide-react";

async function getDashboardData() {
  const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const res = await fetch(`${base}/api/reviews?limit=20&stats=true`, { cache: "no-store" });

  if (!res.ok) {
    return { reviews: [], total: 0, stats: null, error: true as const };
  }

  const data = await res.json();
  return { ...data, error: false as const };
}

export default async function Home() {
  const { reviews, total, stats, error } = await getDashboardData();

  const ratingCounts: Record<number, number> = stats?.ratingCounts ?? { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  const averageRating: number | null = stats?.averageRating ?? null;

  const distribution = [5, 4, 3, 2, 1].map((r) => ({
    rating: `${r}★`,
    count: ratingCounts[r] ?? 0,
  }));

  return (
    <>
      <Navbar total={total} lastFetched={new Date().toLocaleTimeString("en-IN")} />

      <main className="max-w-7xl mx-auto px-6 md:px-8 py-10 w-full">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-semibold text-foreground tracking-tight">Review signal</h1>
            <p className="text-sm text-muted-foreground mt-1.5">
              Latest customer feedback across tracked listings
            </p>
          </div>
          <FetchButton />
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-signal-poor/30 bg-signal-poor/10 px-4 py-3 text-sm text-signal-poor">
            Couldn't reach the reviews API. Showing no data rather than stale or guessed data.
          </div>
        )}

        <div className="mb-8">
          <SentimentStrip ratingCounts={ratingCounts} total={total} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatsCard label="Total reviews" value={total.toString()} icon={<MessageSquare size={18} />} tone="violet" />
          <StatsCard
            label="Average rating"
            value={averageRating === null ? "—" : averageRating.toFixed(1)}
            icon={<Star size={18} />}
            tone={averageRating !== null && averageRating >= 4 ? "good" : "warn"}
          />
          <StatsCard label="5-star reviews" value={(ratingCounts[5] ?? 0).toString()} icon={<TrendingUp size={18} />} tone="good" />
          <StatsCard label="Tracked source" value="Amazon" icon={<Store size={18} />} tone="blue" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mt-8">
          <div className="lg:col-span-2">
            <RatingChart data={distribution} />
          </div>
          <div className="lg:col-span-3">
            <RecentReviews reviews={reviews} />
          </div>
        </div>
      </main>
    </>
  );
}