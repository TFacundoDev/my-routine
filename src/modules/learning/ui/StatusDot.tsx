import { cn } from "@/shared/lib/cn";
import { Icon } from "@/shared/ui";
import { STATUS_LABELS, type ItemStatus } from "../domain/learning";

/** El dibujo de cada estado: vacío por aprender, azul en curso, verde con tilde aprendido. */
export function StatusMark({ status, small = false }: { status: ItemStatus; small?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex flex-none items-center justify-center rounded-full border-2",
        small ? "size-4" : "size-8",
        status === 2 ? "border-ok bg-ok text-white" : status === 1 ? "border-accent" : "border-line",
      )}
    >
      {status === 2 && <Icon name="check" size={small ? 9 : 16} strokeWidth={small ? 4 : 3} />}
      {status === 1 && <span className={cn("rounded-full bg-accent", small ? "size-1.5" : "size-3.5")} />}
    </span>
  );
}

interface StatusDotProps {
  status: ItemStatus;
  title: string;
  onCycle: () => void;
}

/** Círculo que rota entre por aprender, en curso y aprendido. */
export function StatusDot({ status, title, onCycle }: StatusDotProps) {
  return (
    <button
      type="button"
      onClick={onCycle}
      aria-label={`${title}: ${STATUS_LABELS[status]}. Tocá para cambiar`}
      className="flex size-12 flex-none cursor-pointer items-center justify-center transition-transform active:scale-90"
    >
      <StatusMark status={status} />
    </button>
  );
}
