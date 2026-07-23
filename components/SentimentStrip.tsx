interface Props {
  ratingCounts: Record<number, number>;
  total: number;
}

const segments = [
  { star: 5, className: "bg-signal-good" },
  { star: 4, className: "bg-signal-good/70" },
  { star: 3, className: "bg-signal-neutral" },
  { star: 2, className: "bg-signal-poor/70" },
  { star: 1, className: "bg-signal-poor" },
];

export default function SentimentStrip({ ratingCounts, total }: Props) {
  if (total === 0) {
    return <div className="h-2 rounded-full bg-muted" />;
  }

  return (
    <div className="space-y-2">
      <div className="h-2.5 rounded-full overflow-hidden flex bg-muted">
        {segments.map((s) => {
          const count = ratingCounts[s.star] ?? 0;
          const width = (count / total) * 100;
          if (width === 0) return null;
          return (
            <div
              key={s.star}
              className={s.className}
              style={{ width: `${width}%` }}
              title={`${s.star}★ — ${count} review${count === 1 ? "" : "s"}`}
            />
          );
        })}
      </div>
      <div className="flex justify-between text-[11px] font-mono text-muted-foreground">
        <span>5★</span>
        <span>1★</span>
      </div>
    </div>
  );
}