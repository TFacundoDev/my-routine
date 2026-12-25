import { cn } from "@/shared/lib/cn";
import { TONES, type Tone } from "@/shared/ui";

/** Los kilos de cada semana como barritas: de un vistazo se ve si suben. */
export function Trend({ values, tone, className = "h-9" }: { values: Array<number | null>; tone: Tone; className?: string }) {
  const max = Math.max(...values.map((v) => v ?? 0));
  if (max === 0) return null;
  return (
    <span aria-hidden="true" className={cn("flex flex-none items-end gap-1", className)}>
      {values.map((v, i) => (
        <span
          key={i}
          className={cn("w-2.5 origin-bottom animate-[grow-y_500ms_cubic-bezier(0.3,1,0.4,1)_backwards] rounded-full", v === null ? "bg-line-soft" : TONES[tone].fill)}
          // Desde un piso, para que un cambio de pocos kilos se note.
          style={{ height: v === null ? "15%" : `${Math.max(20, 100 - ((max - v) / max) * 300)}%`, animationDelay: `${i * 60}ms` }}
        />
      ))}
    </span>
  );
}
