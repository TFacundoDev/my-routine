import { cn } from "../lib/cn";

interface ChipOption<T extends string | number> {
  value: T;
  label: string;
}

interface ChipGroupProps<T extends string | number> {
  options: ReadonlyArray<ChipOption<T>>;
  value: T;
  onChange: (value: T) => void;
  label: string;
  className?: string;
  /** Botones por fila. Por defecto, todos en una sola fila. */
  columns?: number;
}

/** Selector de una opción entre varias, con botones de igual ancho. */
export function ChipGroup<T extends string | number>({ options, value, onChange, label, className, columns }: ChipGroupProps<T>) {
  return (
    // En la compu no se estira a todo el ancho: queda como un selector compacto.
    <div role="group" aria-label={label} className={cn("grid gap-1.5 lg:max-w-xl", className)} style={{ gridTemplateColumns: `repeat(${columns ?? options.length}, minmax(0, 1fr))` }}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={String(option.value)}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={cn(
              "min-h-11 rounded-xl border px-2 text-sm font-semibold transition-colors cursor-pointer",
              active ? "border-inverse bg-inverse text-inverse-ink" : "border-line bg-surface text-ink hover:bg-surface-muted",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
