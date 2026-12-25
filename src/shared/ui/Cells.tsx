import { cn } from "../lib/cn";
import { TONES, type Tone } from "./tones";

export interface Cell {
  key: string;
  tone: Tone;
  /** Cuánto está hecha, de 0 a 1. */
  fill: number;
}

/** Avance en celdas: una por cosa, que se llena con su color. Al abrir la pantalla se llenan en orden. */
export function Cells({ cells, value, max, label, className }: { cells: Cell[]; value: number; max: number; label: string; className?: string }) {
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} className={cn("flex h-3 gap-1", className)}>
      {cells.map((cell, i) => (
        <span key={cell.key} className="flex-1 overflow-hidden rounded-full bg-current/15">
          <span
            className={cn(
              "block h-full origin-left animate-[grow-x_420ms_cubic-bezier(0.3,1,0.4,1)_backwards] rounded-full transition-[width] duration-500",
              TONES[cell.tone].fill,
            )}
            style={{ width: `${Math.round(Math.min(1, cell.fill) * 100)}%`, animationDelay: `${i * 45}ms` }}
          />
        </span>
      ))}
    </div>
  );
}
