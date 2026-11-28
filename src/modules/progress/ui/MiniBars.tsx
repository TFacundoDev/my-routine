import { cn } from "@/shared/lib/cn";

interface MiniBarsProps {
  values: Array<number | null>;
  label: string;
  className?: string;
}

/** Barritas de tendencia (la última resaltada). Sin datos → barra vacía. */
export function MiniBars({ values, label, className }: MiniBarsProps) {
  const present = values.filter((v): v is number => v !== null);
  const min = present.length ? Math.min(...present) : 0;
  const max = present.length ? Math.max(...present) : 0;
  return (
    <div role="img" aria-label={label} className={cn("flex h-7 items-end gap-1", className)}>
      {values.map((v, i) => {
        const height = v === null ? 8 : max === min ? 60 : 30 + Math.round(((v - min) / (max - min)) * 70);
        return (
          <div
            key={i}
            className={cn("flex-1 rounded-sm", v === null ? "bg-line-soft" : i === values.length - 1 ? "bg-accent" : "bg-accent-soft")}
            style={{ height: `${height}%` }}
          />
        );
      })}
    </div>
  );
}
