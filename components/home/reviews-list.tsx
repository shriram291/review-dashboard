"use client";

import {
  ArrowUpDown,
  Filter,
  MessageSquareOff,
  Search,
  Star,
} from "lucide-react";
import * as React from "react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TARGET_PRODUCTS } from "@/lib/scraper";

export interface Review {
  id: number;
  rating: number;
  title: string | null;
  body: string;
  author: string;
  date: Date | string;
  source: string;
  asin: string;
  reviewId: string;
  sentiment?: string | null;
  tags?: string[] | null;
  createdAt: Date | string;
}

interface ReviewsListProps {
  initialReviews: Review[];
}

export default function ReviewsList({ initialReviews }: ReviewsListProps) {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [ratingFilter, setRatingFilter] = React.useState("all");
  const [productFilter, setProductFilter] = React.useState("all");
  const [sentimentFilter, setSentimentFilter] = React.useState("all");
  const [sortOrder, setSortOrder] = React.useState("newest");

  // Get product name from ASIN
  const getProductName = (asin: string) => {
    const prod = TARGET_PRODUCTS.find((p) => p.asin === asin);
    return prod ? prod.name : "Kardia Device";
  };

  // Filter & Search logic
  const filteredReviews = (() => {
    let result = [...initialReviews];

    // Search query filter (search in title, body, author)
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (r) =>
          r.author.toLowerCase().includes(query) ||
          r.body.toLowerCase().includes(query) ||
          r.title?.toLowerCase().includes(query),
      );
    }

    // Rating filter
    if (ratingFilter !== "all") {
      const stars = parseInt(ratingFilter, 10);
      result = result.filter((r) => r.rating === stars);
    }

    // Product filter
    if (productFilter !== "all") {
      result = result.filter((r) => r.asin === productFilter);
    }

    // Sentiment filter
    if (sentimentFilter !== "all") {
      result = result.filter((r) => r.sentiment === sentimentFilter);
    }

    // Sorting
    result.sort((a, b) => {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();

      if (sortOrder === "newest") {
        return dateB - dateA;
      }
      if (sortOrder === "oldest") {
        return dateA - dateB;
      }
      if (sortOrder === "highest-rating") {
        return b.rating - a.rating;
      }
      if (sortOrder === "lowest-rating") {
        return a.rating - b.rating;
      }
      return 0;
    });

    return result;
  })();

  return (
    <div className="flex flex-col gap-6">
      {/* Controls: Search & Filters */}
      <Card className="shadow-sm border-muted">
        <CardContent className="pt-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          {/* Search bar */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
            <Input
              placeholder="Search reviews by title, content or author..."
              className="pl-9 w-full bg-transparent border-muted focus-visible:ring-primary/20"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Filters and Sorting dropdowns */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Filter by Product */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                <Filter className="size-3" /> Product
              </span>
              <Select
                value={productFilter}
                onValueChange={(val) => setProductFilter(val || "all")}
              >
                <SelectTrigger className="h-9 w-45 bg-background">
                  <SelectValue placeholder="All Products" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Products</SelectItem>
                  {TARGET_PRODUCTS.map((p) => (
                    <SelectItem key={p.asin} value={p.asin}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Filter by Rating */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                <Filter className="size-3" /> Rating
              </span>
              <Select
                value={ratingFilter}
                onValueChange={(val) => setRatingFilter(val || "all")}
              >
                <SelectTrigger className="h-9 w-27.5 bg-background">
                  <SelectValue placeholder="All Stars" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Stars</SelectItem>
                  {[5, 4, 3, 2, 1].map((stars) => (
                    <SelectItem key={stars} value={String(stars)}>
                      {stars} Star{stars > 1 ? "s" : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Filter by Sentiment */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                <Filter className="size-3" /> AI Sentiment
              </span>
              <Select
                value={sentimentFilter}
                onValueChange={(val) => setSentimentFilter(val || "all")}
              >
                <SelectTrigger className="h-9 w-35 bg-background">
                  <SelectValue placeholder="All Sentiments" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sentiments</SelectItem>
                  <SelectItem value="positive">Positive</SelectItem>
                  <SelectItem value="neutral">Neutral</SelectItem>
                  <SelectItem value="negative">Negative</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Sort Order */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                <ArrowUpDown className="size-3" /> Sort
              </span>
              <Select
                value={sortOrder}
                onValueChange={(val) => setSortOrder(val || "newest")}
              >
                <SelectTrigger className="h-9 w-37.5 bg-background">
                  <SelectValue placeholder="Newest First" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="oldest">Oldest First</SelectItem>
                  <SelectItem value="highest-rating">Highest Rating</SelectItem>
                  <SelectItem value="lowest-rating">Lowest Rating</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Reviews feed counter */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold tracking-tight text-foreground flex items-center gap-2">
          Latest Reviews{" "}
          <Badge variant="secondary">{filteredReviews.length} shown</Badge>
        </h2>
        {filteredReviews.length > 20 && (
          <span className="text-xs text-muted-foreground">
            Showing newest 20 stored
          </span>
        )}
      </div>

      {/* Reviews feed */}
      {filteredReviews.length === 0 ? (
        <Card className="flex flex-col items-center justify-center p-12 text-center border-dashed border-muted shadow-none bg-muted/10">
          <MessageSquareOff className="size-12 text-muted-foreground/40 mb-3" />
          <h3 className="text-lg font-semibold tracking-tight">
            No reviews found
          </h3>
          <p className="text-sm text-muted-foreground max-w-sm mt-1">
            We couldn't find any reviews matching your search query or filter
            options. Try adjusting your filters.
          </p>
        </Card>
      ) : (
        <div className="flex flex-col gap-4">
          {filteredReviews.slice(0, 20).map((review) => (
            <Card
              key={review.id || review.reviewId}
              className="group hover:border-primary/30 transition-colors duration-200 shadow-sm"
            >
              <CardHeader className="pb-3 flex flex-col md:flex-row md:items-start md:justify-between gap-2">
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-2">
                    {/* Stars */}
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((starVal) => (
                        <Star
                          key={starVal}
                          className={`size-3.5 ${
                            starVal <= review.rating
                              ? "text-amber-500 fill-amber-500"
                              : "text-muted-foreground/30"
                          }`}
                        />
                      ))}
                    </div>
                    {/* Rating label */}
                    <span className="text-xs font-semibold text-muted-foreground">
                      {review.rating} / 5
                    </span>
                    {/* Source */}
                    <Badge
                      variant="outline"
                      className="h-5 text-[10px] font-bold tracking-wide uppercase px-2"
                    >
                      {review.source}
                    </Badge>
                    {/* Sentiment */}
                    {review.sentiment && (
                      <Badge
                        variant="outline"
                        className={`h-5 text-[10px] font-bold tracking-wide uppercase px-2 border ${
                          review.sentiment === "positive"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20"
                            : review.sentiment === "negative"
                              ? "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20"
                              : "bg-zinc-50 text-zinc-600 border-zinc-200 dark:bg-zinc-500/10 dark:text-zinc-400 dark:border-zinc-500/20"
                        }`}
                      >
                        {review.sentiment}
                      </Badge>
                    )}
                  </div>
                  {/* Title */}
                  <CardTitle className="text-base font-semibold group-hover:text-primary transition-colors">
                    {review.title || "No Title"}
                  </CardTitle>
                  <CardDescription className="text-xs text-muted-foreground font-medium">
                    Product:{" "}
                    <span className="text-foreground">
                      {getProductName(review.asin)}
                    </span>{" "}
                    (ASIN: {review.asin})
                  </CardDescription>
                  {/* Tags */}
                  {review.tags && review.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {review.tags.map((tag) => (
                        <span
                          key={tag}
                          className="bg-primary/5 text-primary border border-primary/10 text-[10px] py-0.5 px-2.5 rounded-full font-medium"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-col items-start md:items-end text-xs text-muted-foreground">
                  <span className="font-semibold text-foreground">
                    {review.author}
                  </span>
                  <span>
                    {new Date(review.date).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="pb-4">
                <p className="text-sm leading-relaxed text-foreground/90 whitespace-pre-wrap">
                  {review.body}
                </p>
              </CardContent>
              <CardFooter className="pt-0 pb-3 flex items-center justify-between text-[10px] text-muted-foreground border-t border-muted/50 mt-2">
                <span>Review ID: {review.reviewId}</span>
                <span>
                  Ingested:{" "}
                  {new Date(review.createdAt).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "2-digit",
                    year: "2-digit",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
