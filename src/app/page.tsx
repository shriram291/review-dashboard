import { Suspense } from "react";
import { ReviewsDashboard } from "@/components/reviews-dashboard";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
      <header className="mb-8 space-y-1">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">The Review Dash</h1>
        <p className="text-muted-foreground">
          Latest customer reviews for AliveCor / Kardia products, newest first.
        </p>
      </header>

      {/* useSearchParams (in ReviewsDashboard) requires a Suspense boundary. */}
      <Suspense>
        <ReviewsDashboard />
      </Suspense>
    </main>
  );
}
