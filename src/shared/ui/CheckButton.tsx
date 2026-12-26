import { cn } from "../lib/cn";
import { Icon } from "./Icon";
import { TONES, type Tone } from "./tones";

interface CheckButtonProps {
  checked: boolean;
  onToggle: () => void;
  label: string;
  /** Color de la sección: el borde mientras falta y el relleno al tildarla. Sin color, gris y verde. */
  tone?: Tone;
  className?: string;
}

/** Casilla grande (≥44px) para tildar: vacía si falta, llena si está hecha. El label describe la acción para lectores de pantalla. */
export function CheckButton({ checked, onToggle, label, tone, className }: CheckButtonProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={checked}
      aria-label={label}
      className={cn(
        "flex size-11 flex-none cursor-pointer items-center justify-center rounded-xl border-2 transition-[background-color,border-color,transform] duration-200 active:scale-85",
        checked ? cn(TONES[tone ?? "ok"].solid, "border-transparent") : cn("bg-surface", !tone ? "border-line" : tone === "neutral" ? "border-muted" : TONES[tone].border),
        className,
      )}
    >
      {checked && <Icon name="check" size={20} strokeWidth={3} className="animate-[bounce-in_320ms_ease-out]" />}
    </button>
  );
}
