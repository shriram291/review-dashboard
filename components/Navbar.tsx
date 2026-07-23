interface Props {
  total: number;
  lastFetched?: string | null;
}

export default function Navbar({ total, lastFetched }: Props) {
  return (
    <header className="bg-background" style={{ boxShadow: "0 1px 2px 0 rgb(0 0 0 / 0.04)" }}>
      <div className="max-w-7xl mx-auto px-6 md:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className="h-8 w-8 rounded-lg flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, var(--accent-violet), var(--accent-blue))" }}
          >
            <span className="font-mono text-xs font-semibold text-white">R</span>
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground leading-none">Review Monitor</p>
            <p className="text-xs text-muted-foreground leading-none mt-1">Internal tool</p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono text-muted-foreground">
          {lastFetched && <span>Last fetch {lastFetched}</span>}
          <span className="flex items-center gap-1.5 bg-muted rounded-full px-3 py-1.5">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-signal-good" />
            {total} stored
          </span>
        </div>
      </div>
    </header>
  );
}