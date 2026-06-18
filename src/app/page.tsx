import { HeaderBar } from "@/components/header-bar";
import { ReviewGrid } from "@/components/review-grid";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <HeaderBar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <ReviewGrid />
      </main>
    </div>
  );
}
