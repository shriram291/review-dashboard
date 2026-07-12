import { MessageSquare, Star } from "lucide-react";
import { getAllReviews } from "@/actions/reviewActions";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { TARGET_PRODUCTS } from "@/lib/scraper";

export default async function StatsPanel() {
  const allReviews = await getAllReviews();
  const totalReviews = allReviews.length;

  // Calculate average rating
  const avgRating =
    totalReviews > 0
      ? (
          allReviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews
        ).toFixed(1)
      : "0.0";

  // Calculate rating distribution
  const distribution = [5, 4, 3, 2, 1].map((stars) => {
    const count = allReviews.filter((r) => r.rating === stars).length;
    const percentage =
      totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0;
    return { stars, count, percentage };
  });

  // Calculate product distribution
  const productDistribution = TARGET_PRODUCTS.map((prod) => {
    const count = allReviews.filter((r) => r.asin === prod.asin).length;
    return { ...prod, count };
  });

  // Calculate AI sentiment distribution
  const positiveCount = allReviews.filter(
    (r) => r.sentiment === "positive",
  ).length;
  const negativeCount = allReviews.filter(
    (r) => r.sentiment === "negative",
  ).length;
  const neutralCount = allReviews.filter(
    (r) => r.sentiment === "neutral",
  ).length;
  const unclassifiedCount = allReviews.filter((r) => !r.sentiment).length;

  const getSentimentPct = (count: number) =>
    totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0;

  const sentimentDistribution = [
    {
      name: "Positive",
      count: positiveCount,
      percentage: getSentimentPct(positiveCount),
      color: "bg-emerald-500",
    },
    {
      name: "Neutral",
      count: neutralCount,
      percentage: getSentimentPct(neutralCount),
      color: "bg-zinc-500",
    },
    {
      name: "Negative",
      count: negativeCount,
      percentage: getSentimentPct(negativeCount),
      color: "bg-rose-500",
    },
  ];

  if (unclassifiedCount > 0) {
    sentimentDistribution.push({
      name: "Unclassified",
      count: unclassifiedCount,
      percentage: getSentimentPct(unclassifiedCount),
      color: "bg-zinc-300 dark:bg-zinc-800",
    });
  }

  return (
    <div className="grid gap-6 md:grid-cols-4">
      {/* Total Reviews Card */}
      <Card className="hover:scale-[1.01] transition-transform duration-200 shadow-sm border-muted">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div className="flex flex-col gap-1">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Stored
            </CardTitle>
            <CardDescription className="sr-only">
              Count of total reviews stored in database
            </CardDescription>
          </div>
          <MessageSquare className="size-5 text-primary" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold tracking-tight">
            {totalReviews}
          </div>
          <p className="text-xs text-muted-foreground mt-1">Ingested reviews</p>
        </CardContent>
      </Card>

      {/* Average Rating Card */}
      <Card className="hover:scale-[1.01] transition-transform duration-200 shadow-sm border-muted">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div className="flex flex-col gap-1">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Average Rating
            </CardTitle>
            <CardDescription className="sr-only">
              Average star rating of all reviews
            </CardDescription>
          </div>
          <Star className="size-5 text-amber-500 fill-amber-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold tracking-tight">
            {avgRating} / 5.0
          </div>
          <div className="flex items-center gap-1 mt-1">
            {Array.from({ length: 5 }).map((_, i) => {
              const starVal = i + 1;
              const isFilled = starVal <= Math.round(Number(avgRating));
              return (
                <Star
                  key={starVal}
                  className={`size-3 ${
                    isFilled
                      ? "text-amber-500 fill-amber-500"
                      : "text-muted-foreground/30"
                  }`}
                />
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Product Breakdown Card */}
      <Card className="hover:scale-[1.01] transition-transform duration-200 shadow-sm border-muted md:col-span-2">
        <CardHeader className="pb-2">
          <div className="flex flex-col gap-1">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Distribution by Product
            </CardTitle>
            <CardDescription className="sr-only">
              Overview of review counts across Kardia devices
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {productDistribution.map((prod) => {
            const pct =
              totalReviews > 0
                ? Math.round((prod.count / totalReviews) * 100)
                : 0;
            return (
              <div key={prod.asin} className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="truncate max-w-50">{prod.name}</span>
                  <span className="text-muted-foreground">
                    {prod.count} ({pct}%)
                  </span>
                </div>
                <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Rating Breakdown Card */}
      <Card className="hover:scale-[1.01] transition-transform duration-200 shadow-sm border-muted md:col-span-2">
        <CardHeader className="pb-2">
          <div className="flex flex-col gap-1">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Rating Distribution
            </CardTitle>
            <CardDescription className="sr-only">
              Detailed breakdown of star ratings
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {distribution.map((dist) => (
            <div key={dist.stars} className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-xs font-medium">
                <div className="flex items-center gap-1">
                  <span>{dist.stars}</span>
                  <Star className="size-3 text-amber-500 fill-amber-500" />
                </div>
                <span className="text-muted-foreground">
                  {dist.count} ({dist.percentage}%)
                </span>
              </div>
              <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-500 rounded-full transition-all duration-500"
                  style={{ width: `${dist.percentage}%` }}
                />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* AI Sentiment Analysis Card */}
      <Card className="hover:scale-[1.01] transition-transform duration-200 shadow-sm border-muted md:col-span-2">
        <CardHeader className="pb-2">
          <div className="flex flex-col gap-1">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              AI Sentiment Analysis
            </CardTitle>
            <CardDescription className="sr-only">
              Overview of review sentiments classified by DeepSeek
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {sentimentDistribution.map((item) => (
            <div key={item.name} className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-xs font-medium">
                <span>{item.name}</span>
                <span className="text-muted-foreground">
                  {item.count} ({item.percentage}%)
                </span>
              </div>
              <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                <div
                  className={`h-full ${item.color} rounded-full transition-all duration-500`}
                  style={{ width: `${item.percentage}%` }}
                />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
