import { cn } from "../lib/cn";
import { Icon } from "./Icon";

interface CheckButtonProps {
  checked: boolean;
  onToggle: () => void;
  label: string;
  size?: "md" | "lg";
  className?: string;
}

/** Casilla grande (≥44px) para tildar. El label describe la acción para lectores de pantalla. */
export function CheckButton({ checked, onToggle, label, size = "md", className }: CheckButtonProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={checked}
      aria-label={label}
      className={cn(
        "flex flex-none items-center justify-center rounded-xl border-2 transition-colors cursor-pointer",
        size === "md" ? "size-11" : "size-12",
        checked ? "border-ok bg-ok text-white" : "border-line bg-surface",
        className,
      )}
    >
      {checked && <Icon name="check" size={18} strokeWidth={3} />}
    </button>
  );
}
