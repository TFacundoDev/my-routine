import { cn } from "../lib/cn";
import { Icon } from "./Icon";
import { TONES, type Tone } from "./tones";

interface FabProps {
  label: string;
  onClick: () => void;
  /** El color de la sección. */
  tone?: Tone;
}

/** Botón flotante para la acción principal de anotar. */
export function Fab({ label, onClick, tone = "neutral" }: FabProps) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn(
        "fixed bottom-24 right-5 z-30 sm:right-8 lg:bottom-8 lg:right-[max(2.5rem,calc((100vw_-_79rem)/2_+_2.5rem))] flex size-15 cursor-pointer items-center justify-center rounded-2xl transition-transform duration-200 active:scale-90 shadow-lg",
        TONES[tone].solid,
      )}
    >
      <Icon name="plus" size={26} strokeWidth={2.5} />
    </button>
  );
}
