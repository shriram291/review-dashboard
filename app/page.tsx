import { Activity } from "lucide-react";
import { Suspense } from "react";
import { getLatestReviews } from "@/actions/reviewActions";
import ReviewsListSkeleton from "@/components/home/reviewsListSkeleton";
import StatsSkeleton from "@/components/home/statsSkeleton";
import Footer from "@/components/layout/footer";
import RefreshButton from "../components/home/refresh-button";
import ReviewsList from "../components/home/reviews-list";
import StatsPanel from "../components/home/stats";

async function ReviewsListContainer() {
  const reviews = await getLatestReviews();
  return <ReviewsList initialReviews={reviews} />;
}

export default function DashboardPage() {
  return (
    <div className="flex flex-col flex-1 bg-zinc-50/50 dark:bg-zinc-950 font-sans">
      {/* Top Navigation / Header */}
      <header className="sticky top-0 z-40 w-full border-b border-muted bg-background/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="bg-primary/10 p-2 rounded-lg text-primary flex items-center justify-center">
              <Activity className="size-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold tracking-tight text-foreground flex items-center gap-1.5">
                AliveCore Review Dash
              </span>
              <span className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">
                KardiaMobile Analytics
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <RefreshButton />
          </div>
        </div>
      </header>

      {/* Main Dashboard Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-8">
        {/* Intro Banner */}
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between border-b border-muted pb-4">
          <div className="flex flex-col">
            <h1 className="text-2xl font-black tracking-tight text-foreground sm:text-3xl">
              Device Feedback Overview
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Monitor customer reviews, star ratings, and product sentiment from
              online marketplaces.
            </p>
          </div>
        </div>

        {/* Statistics Panels */}
        <Suspense fallback={<StatsSkeleton />}>
          <StatsPanel />
        </Suspense>

        {/* Review Ingestion & Lists */}
        <Suspense fallback={<ReviewsListSkeleton />}>
          <ReviewsListContainer />
        </Suspense>
      </main>

      {/* Footer */}
      <Suspense>
        <Footer />
      </Suspense>
    </div>
  );
}
