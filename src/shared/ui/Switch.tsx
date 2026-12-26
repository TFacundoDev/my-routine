import { cn } from "../lib/cn";

/** Interruptor de sí/no, con su texto a la izquierda. */
export function Switch({
  checked,
  onChange,
  label,
  hint,
  className = "bg-surface",
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  hint?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn("flex min-h-15 w-full cursor-pointer items-center justify-between gap-3 rounded-2xl px-4 text-left", className)}
    >
      <span className="flex flex-col gap-0.5">
        <span className="text-[15px] font-semibold">{label}</span>
        {hint && <span className="text-[13px] text-muted">{hint}</span>}
      </span>
      <span aria-hidden="true" className={cn("flex h-7 w-12 flex-none items-center rounded-full p-0.5 transition-colors", checked ? "bg-accent" : "bg-line")}>
        <span className={cn("size-6 rounded-full bg-white shadow transition-transform", checked && "translate-x-5")} />
      </span>
    </button>
  );
}
