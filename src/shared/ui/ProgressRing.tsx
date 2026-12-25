import { cn } from "../lib/cn";
import { TONES, type Tone } from "./tones";

interface ProgressRingProps {
  value: number;
  max: number;
  /** Qué mide, para los lectores de pantalla. */
  label: string;
  tone?: Tone;
}

const RADIUS = 24;
const LENGTH = 2 * Math.PI * RADIUS;

/** Avance en forma de anillo con el número adentro. */
export function ProgressRing({ value, max, label, tone = "accent" }: ProgressRingProps) {
  const ratio = max > 0 ? Math.min(value / max, 1) : 0;
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} className="relative size-15 flex-none">
      <svg viewBox="0 0 56 56" className="size-full -rotate-90" aria-hidden="true">
        <circle cx="28" cy="28" r={RADIUS} fill="none" strokeWidth="5" className="stroke-line-soft" />
        {ratio > 0 && (
          <circle
            cx="28"
            cy="28"
            r={RADIUS}
            fill="none"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={`${LENGTH * ratio} ${LENGTH}`}
            className={cn("animate-[ring-in_700ms_cubic-bezier(0.3,1,0.4,1)] transition-[stroke-dasharray] duration-500", TONES[tone].stroke)}
          />
        )}
      </svg>
      <span className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span className="font-display text-lg font-bold tabular-nums">{value}</span>
        <span className="text-[10px] text-muted tabular-nums">/{max}</span>
      </span>
    </div>
  );
}
