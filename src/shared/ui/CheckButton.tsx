import { cn } from "../lib/cn";
import { Icon, type IconName } from "./Icon";
import { TONES, type Tone } from "./tones";

interface CheckButtonProps {
  checked: boolean;
  onToggle: () => void;
  label: string;
  /** Color al tildarla: el de la sección. */
  tone?: Tone;
  /** Ícono mientras no está tildada, para ubicarse de un vistazo. */
  icon?: IconName | undefined;
  className?: string;
}

/** Casilla grande (≥44px) para tildar. El label describe la acción para lectores de pantalla. */
export function CheckButton({ checked, onToggle, label, tone = "ok", icon, className }: CheckButtonProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={checked}
      aria-label={label}
      className={cn(
        "flex size-11 flex-none cursor-pointer items-center justify-center rounded-xl border-2 transition-[background-color,border-color,transform] duration-200 active:scale-85",
        checked ? cn(TONES[tone].solid, TONES[tone].border) : icon ? cn(TONES[tone].soft, "border-transparent") : "border-line bg-surface",
        className,
      )}
    >
      {checked ? <Icon name="check" size={20} strokeWidth={3} className="animate-[bounce-in_320ms_ease-out]" /> : icon && <Icon name={icon} size={20} />}
    </button>
  );
}
