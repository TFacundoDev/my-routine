import { cn } from "../lib/cn";
import { TONES, type Tone } from "./tones";

interface ProgressBarProps {
  value: number;
  max: number;
  tone?: Tone;
  className?: string;
  label?: string;
}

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
      <div className={cn("h-full rounded-full transition-[width] duration-500", TONES[tone].fill)} style={{ width: `${pct}%` }} />
    </div>
  );
}
