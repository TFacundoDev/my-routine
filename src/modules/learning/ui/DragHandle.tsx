import { cn } from "@/shared/lib/cn";
import { Icon } from "@/shared/ui";

/** Lo que da dnd-kit para que un botón arrastre la fila. */
export interface Handle {
  attach: (el: HTMLElement | null) => void;
  props: Record<string, unknown>;
  label: string;
}

/** Manija para arrastrar: un botón con ⋮⋮ que no hace scroll al tocarlo. */
export function DragHandle({ attach, props, label, className }: Handle & { className?: string }) {
  return (
    <button
      ref={attach}
      type="button"
      aria-label={label}
      {...props}
      className={cn("flex size-10 flex-none cursor-grab touch-none items-center justify-center rounded-lg text-muted active:cursor-grabbing", className)}
    >
      <Icon name="grip" size={18} />
    </button>
  );
}
