import { cn } from "@/shared/lib/cn";
import { CheckButton, Icon } from "@/shared/ui";
import type { PlannedBlock } from "../domain/day";

export interface BlockProgress {
  value: number;
  max: number;
  unit: string;
  /** Lo que falta además del número, si hay algo. */
  note: string | null;
  complete: boolean;
}

interface BlockRowProps {
  block: PlannedBlock;
  done: boolean;
  skipped: boolean;
  /** Es la hora de este bloque: se resalta el borde. */
  current: boolean;
  onToggle: () => void;
  /** Tocar el bloque abre su detalle. */
  onOpen: () => void;
  onOptions: () => void;
}

/** Tarjeta del bloque: solo nombre y horario. El avance y lo que falta se ven al tocarla. */
export function BlockRow({ block, done, skipped, current, onToggle, onOpen, onOptions }: BlockRowProps) {
  const highlighted = current && !done && !skipped;
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-2xl border-2 py-3 pr-1.5 pl-3.5",
        skipped && "border-dashed border-line bg-transparent",
        !skipped && (done ? "border-transparent bg-surface-muted" : highlighted ? "border-accent bg-surface" : "border-transparent bg-surface"),
      )}
    >
      {skipped ? (
        <span aria-hidden="true" className="flex size-7 flex-none items-center justify-center rounded-full border-2 border-dashed border-line" />
      ) : (
        <CheckButton checked={done} onToggle={onToggle} label={`${done ? "Desmarcar" : "Marcar"} ${block.title}`} />
      )}
      <button type="button" aria-haspopup="dialog" onClick={onOpen} className="flex min-w-0 flex-1 cursor-pointer flex-col gap-0.5 text-left">
        <span className={cn("text-base font-semibold", done && "text-muted line-through", skipped && "text-muted")}>{block.title}</span>
        <span className="text-[13px] text-muted">
          {block.time} – {block.end}
          {highlighted && <span className="font-semibold text-accent"> · ahora</span>}
          {skipped && " · hoy no"}
          {block.extra && !skipped && " · solo hoy"}
        </span>
      </button>
      <button
        type="button"
        aria-label={`Opciones de ${block.title}`}
        aria-haspopup="dialog"
        onClick={onOptions}
        className="flex size-11 flex-none cursor-pointer items-center justify-center rounded-xl text-muted"
      >
        <Icon name="more" size={20} strokeWidth={3} />
      </button>
    </div>
  );
}
