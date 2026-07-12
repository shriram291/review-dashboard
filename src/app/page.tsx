import { ReviewDashboard } from "@/components/review-dashboard";

export default function HomePage() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-10 space-y-2">
        <p className="text-sm font-medium uppercase tracking-wider text-primary">
          AliveCor Internal
        </p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Review Dash
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Monitor recent Amazon reviews for KardiaMobile products.
        </p>
      </header>
      <ReviewDashboard />
    </main>
  );
}
