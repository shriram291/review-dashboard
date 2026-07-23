interface Props {
  data: { rating: string; count: number }[];
}

const barGradient: Record<string, string> = {
  "5★": "linear-gradient(90deg, oklch(0.72 0.17 152), oklch(0.78 0.15 152))",
  "4★": "linear-gradient(90deg, oklch(0.72 0.17 152 / 0.75), oklch(0.78 0.15 152 / 0.75))",
  "3★": "linear-gradient(90deg, oklch(0.8 0.15 85), oklch(0.85 0.13 85))",
  "2★": "linear-gradient(90deg, oklch(0.63 0.24 25 / 0.7), oklch(0.68 0.22 25 / 0.7))",
  "1★": "linear-gradient(90deg, oklch(0.63 0.24 25), oklch(0.58 0.22 25))",
};

export default function RatingChart({ data }: Props) {
  const total = data.reduce((s, d) => s + d.count, 0) || 1;
  const max = Math.max(1, ...data.map((d) => d.count));

  return (
    <div
      className="bg-card text-card-foreground rounded-xl border border-border p-6 h-full"
      style={{ boxShadow: "var(--shadow-card)" }}
    >
      <h2 className="text-sm font-semibold text-foreground">Rating distribution</h2>
      <p className="text-xs text-muted-foreground mt-0.5 mb-6">Across all stored reviews</p>

      <div className="space-y-4">
        {data.map((d) => (
          <div key={d.rating} className="flex items-center gap-3">
            <span className="w-7 font-mono text-xs text-muted-foreground tabular-nums">
              {d.rating}
            </span>
            <div className="flex-1 h-3 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${(d.count / max) * 100}%`,
                  background: barGradient[d.rating] ?? "var(--muted-foreground)",
                }}
              />
            </div>
            <span className="w-16 text-right font-mono text-xs text-muted-foreground tabular-nums">
              {d.count} · {Math.round((d.count / total) * 100)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}