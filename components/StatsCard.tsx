import { ReactNode } from "react";

type Tone = "good" | "warn" | "neutral" | "violet" | "blue";

interface Props {
  label: string;
  value: string;
  icon: ReactNode;
  tone?: Tone;
}

const toneStyles: Record<Tone, { icon: string; accent: string }> = {
  good: { icon: "bg-signal-good/12 text-signal-good", accent: "bg-signal-good" },
  warn: { icon: "bg-signal-neutral/12 text-signal-neutral", accent: "bg-signal-neutral" },
  neutral: { icon: "bg-muted text-muted-foreground", accent: "bg-border" },
  violet: { icon: "bg-accent-violet/12 text-accent-violet", accent: "bg-accent-violet" },
  blue: { icon: "bg-accent-blue/12 text-accent-blue", accent: "bg-accent-blue" },
};

export default function StatsCard({ label, value, icon, tone = "neutral" }: Props) {
  const style = toneStyles[tone];

  return (
    <div
      className="relative overflow-hidden bg-card text-card-foreground rounded-xl border border-border p-5 transition-shadow duration-150 hover:shadow-[var(--shadow-card-hover)]"
      style={{ boxShadow: "var(--shadow-card)" }}
    >
      <div className={`absolute top-0 left-0 right-0 h-1 ${style.accent}`} />
      <div className="flex items-start justify-between pt-1">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {label}
          </p>
          <p className="font-mono text-[2rem] leading-none font-semibold text-foreground mt-3 tabular-nums">
            {value}
          </p>
        </div>
        <div className={`rounded-full p-2.5 ${style.icon}`}>{icon}</div>
      </div>
    </div>
  );
}