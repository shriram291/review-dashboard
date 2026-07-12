import { Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { isMockExternalId } from "@/lib/reviews/mock-data";
import { formatReviewDate, starLabel } from "@/lib/utils";

export interface ReviewItem {
  id: string;
  externalId: string;
  rating: number;
  title: string | null;
  body: string;
  author: string;
  reviewDate: string | Date;
  source: string;
  productAsin: string;
}

interface ReviewCardProps {
  review: ReviewItem;
}

export function ReviewCard({ review }: ReviewCardProps) {
  const isMock = isMockExternalId(review.externalId);

  return (
    <Card className="h-full">
      <CardHeader className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1" aria-label={starLabel(review.rating)}>
            {Array.from({ length: 5 }).map((_, index) => (
              <Star
                key={index}
                className={`h-4 w-4 ${
                  index < review.rating
                    ? "fill-amber-400 text-amber-400"
                    : "text-muted-foreground/40"
                }`}
              />
            ))}
            <span className="ml-2 text-sm font-medium">{review.rating}/5</span>
          </div>
          <div className="flex items-center gap-2">
            {isMock ? (
              <Badge variant="outline" className="border-amber-500 text-amber-700 dark:text-amber-300">
                Mock data
              </Badge>
            ) : (
              <Badge variant="outline" className="border-emerald-600 text-emerald-700 dark:text-emerald-300">
                Live Amazon
              </Badge>
            )}
            <Badge variant="secondary" className="capitalize">
              {review.source}
            </Badge>
            <Badge variant="outline">{review.productAsin}</Badge>
          </div>
        </div>
        {review.title ? (
          <CardTitle className="text-base">{review.title}</CardTitle>
        ) : null}
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm leading-relaxed text-muted-foreground">
          {review.body}
        </p>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>{review.author}</span>
          <time dateTime={new Date(review.reviewDate).toISOString()}>
            {formatReviewDate(review.reviewDate)}
          </time>
        </div>
      </CardContent>
    </Card>
  );
}
