import { cn } from "@/shared/lib/cn";
import { Icon } from "@/shared/ui";
import { STATUS_LABELS, type ItemStatus } from "../domain/learning";

interface StatusDotProps {
  status: ItemStatus;
  title: string;
  onCycle: () => void;
}

/** Círculo que rota entre por aprender, aprendiendo y aprendido. */
export function StatusDot({ status, title, onCycle }: StatusDotProps) {
  return (
    <button
      type="button"
      onClick={onCycle}
      aria-label={`${title}: ${STATUS_LABELS[status]}. Tocá para cambiar`}
      className="flex size-11 flex-none cursor-pointer items-center justify-center"
    >
      <span
        className={cn(
          "flex size-8 items-center justify-center rounded-full border-2",
          status === 2 ? "border-ok bg-ok text-white" : status === 1 ? "border-accent bg-surface" : "border-line bg-surface",
        )}
      >
        {status === 2 && <Icon name="check" size={14} strokeWidth={3} />}
        {status === 1 && <span className="size-3 rounded-full bg-accent" />}
      </span>
    </button>
  );
}
