import { Star } from "lucide-react";
import { formatDate, formatRating, ratingBand, sentimentColor } from "@/lib/format";

interface ReviewItem {
  id: string;
  title: string | null;
  author: string | null;
  body: string | null;
  rating: number | null;
  reviewDate: string | Date | null;
  source: string;
}

interface Props {
  reviews: ReviewItem[];
}

const avatarPalette = [
  "bg-signal-good/15 text-signal-good",
  "bg-accent-blue/15 text-accent-blue",
  "bg-accent-violet/15 text-accent-violet",
  "bg-signal-neutral/15 text-signal-neutral",
];

function avatarStyle(name: string | null) {
  const key = name || "?";
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  return avatarPalette[hash % avatarPalette.length];
}

function initials(name: string | null) {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  return (parts[0]?.[0] ?? "").concat(parts[1]?.[0] ?? "").toUpperCase() || "?";
}

export default function RecentReviews({ reviews }: Props) {
  return (
    <div
      className="bg-card text-card-foreground rounded-xl border border-border p-6 h-full"
      style={{ boxShadow: "var(--shadow-card)" }}
    >
      <h2 className="text-sm font-semibold text-foreground">Latest reviews</h2>
      <p className="text-xs text-muted-foreground mt-0.5 mb-6">Newest first · up to 20 shown</p>

      {reviews.length === 0 ? (
        <div className="text-sm text-muted-foreground py-14 text-center">
          No reviews stored yet — run a fetch to pull the latest reviews in.
        </div>
      ) : (
        <div className="divide-y divide-border">
          {reviews.map((review) => {
            const band = ratingBand(review.rating);
            const colors = sentimentColor(band);

            return (
              <div key={review.id} className="flex gap-3.5 py-4 first:pt-0 last:pb-0">
                <div
                  className={`h-9 w-9 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${avatarStyle(
                    review.author
                  )}`}
                >
                  <span className="text-xs font-semibold">{initials(review.author)}</span>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="font-medium text-foreground text-sm truncate">
                        {review.title || "Untitled review"}
                      </h3>
                      <p className="text-xs font-mono text-muted-foreground/70 mt-0.5">
                        {review.author || "Anonymous"} · {formatDate(review.reviewDate)}
                      </p>
                    </div>

                    <div
                      className={`shrink-0 flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-mono ${colors.chip}`}
                    >
                      {review.rating !== null && <Star size={11} className="fill-current" />}
                      {formatRating(review.rating)}
                    </div>
                  </div>

                  <p className="text-sm text-muted-foreground mt-2 line-clamp-2 leading-relaxed">
                    {review.body || "No review text provided."}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}