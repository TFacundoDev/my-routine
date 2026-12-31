import { cn } from "@/shared/lib/cn";
import { Icon, type IconName } from "@/shared/ui";

interface ToolButtonProps {
  icon: IconName;
  label: string;
  onClick: () => void;
  danger?: boolean;
}

/** Una acción sobre lo que está abierto, a mano y sin hacerse notar: ícono y nombre. */
export function ToolButton({ icon, label, onClick, danger = false }: ToolButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-3 text-sm font-semibold transition-colors active:bg-bg",
        danger ? "text-danger" : "text-muted hover:text-ink",
      )}
    >
      <Icon name={icon} size={18} />
      {label}
    </button>
  );
}
