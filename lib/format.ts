export type SentimentBand = "good" | "neutral" | "poor" | "unknown";

export function ratingBand(rating: number | null | undefined): SentimentBand {
  if (rating === null || rating === undefined || Number.isNaN(rating)) return "unknown";
  if (rating >= 4) return "good";
  if (rating >= 3) return "neutral";
  return "poor";
}

export function formatRating(rating: number | null | undefined): string {
  if (rating === null || rating === undefined || Number.isNaN(rating)) return "—";
  return rating.toFixed(1);
}

export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return "Date unknown";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "Date unknown";
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function sentimentColor(band: SentimentBand) {
  const map = {
    good: {
      dot: "bg-signal-good",
      text: "text-signal-good",
      chip: "bg-signal-good/10 text-signal-good",
    },
    neutral: {
      dot: "bg-signal-neutral",
      text: "text-signal-neutral",
      chip: "bg-signal-neutral/10 text-signal-neutral",
    },
    poor: {
      dot: "bg-signal-poor",
      text: "text-signal-poor",
      chip: "bg-signal-poor/10 text-signal-poor",
    },
    unknown: {
      dot: "bg-signal-unknown",
      text: "text-signal-unknown",
      chip: "bg-signal-unknown/10 text-signal-unknown",
    },
  };
  return map[band];
}