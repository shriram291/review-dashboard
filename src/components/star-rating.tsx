import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface StarRatingProps {
  /** 1..5, or null when the rating could not be parsed. */
  rating: number | null;
  className?: string;
}

export function StarRating({ rating, className }: StarRatingProps) {
  if (rating === null) {
    return <span className="text-xs text-muted-foreground">No rating</span>;
  }

  return (
    <div
      className={cn("flex items-center gap-0.5", className)}
      role="img"
      aria-label={`${rating} out of 5 stars`}
    >
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={cn(
            "size-4",
            i < rating ? "fill-amber-400 text-amber-400" : "fill-muted text-muted-foreground/40"
          )}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}
