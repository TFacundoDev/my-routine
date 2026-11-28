import { cn } from "../lib/cn";

interface ProgressBarProps {
  value: number;
  max: number;
  tone?: "ok" | "accent" | "gym";
  className?: string;
  label?: string;
}

const tones = { ok: "bg-ok", accent: "bg-accent", gym: "bg-gym" } as const;

export function ProgressBar({ value, max, tone = "ok", className, label }: ProgressBarProps) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.min(value, max)}
      aria-label={label}
      className={cn("h-1.5 overflow-hidden rounded-full bg-line-soft", className)}
    >
      <div className={cn("h-full rounded-full transition-[width]", tones[tone])} style={{ width: `${pct}%` }} />
    </div>
  );
}
