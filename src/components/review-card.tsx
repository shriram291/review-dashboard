import { BadgeCheck } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StarRating } from "@/components/star-rating";
import { formatReviewDate } from "@/lib/format";
import type { ReviewListItem } from "@/db/queries";

export function ReviewCard({ review }: { review: ReviewListItem }) {
  return (
    <Card className="flex flex-col gap-0">
      <CardHeader className="gap-2">
        <div className="flex items-start justify-between gap-3">
          <StarRating rating={review.rating} />
          {review.verifiedPurchase && (
            <Badge variant="secondary" className="gap-1 text-emerald-700 dark:text-emerald-400">
              <BadgeCheck className="size-3.5" aria-hidden="true" />
              Verified
            </Badge>
          )}
        </div>

        {review.title && (
          <h3 className="text-base leading-snug font-semibold">{review.title}</h3>
        )}
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-3">
        {review.body && (
          <p className="text-sm leading-relaxed text-muted-foreground line-clamp-6">
            {review.body}
          </p>
        )}

        <div className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
          <span className="font-medium text-foreground">{review.author ?? "Anonymous"}</span>
          <span aria-hidden>·</span>
          <span>{formatReviewDate(review.reviewedAt)}</span>
          {review.country && (
            <>
              <span aria-hidden>·</span>
              <span>{review.country}</span>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <Badge variant="outline" className="font-normal">
            {review.productTitle}
          </Badge>
          <Badge variant="outline" className="font-normal text-muted-foreground">
            {review.source}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}
