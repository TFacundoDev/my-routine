import { cn } from "@/shared/lib/cn";
import { CheckButton, Icon, type IconName } from "@/shared/ui";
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
  /** Es la hora de este bloque: se resalta y muestra cuánto le queda. */
  current: boolean;
  /** Ya terminó su horario. Si quedó sin hacer, se ve más apagado (sin reproches). */
  past?: boolean;
  /** Minutos que le quedan al bloque actual (null si no es el actual). */
  minutesLeft?: number | null;
  onToggle: () => void;
  /** Tocar el bloque abre su detalle. */
  onOpen: () => void;
  onOptions: () => void;
}

/** Tarjeta del bloque: solo nombre y horario. El avance y lo que falta se ven al tocarla. */
/** Icono chico según la acción del bloque, para ubicarse de un vistazo. Los comunes no llevan. */
const KIND_ICONS: Partial<Record<PlannedBlock["kind"], IconName>> = { gym: "gym", meal: "food", english: "talk", study: "learn", run: "run" };

export function BlockRow({ block, done, skipped, current, past = false, minutesLeft = null, onToggle, onOpen, onOptions }: BlockRowProps) {
  const highlighted = current && !done && !skipped;
  const faded = past && !done && !skipped && !current;
  const icon = KIND_ICONS[block.kind];
  return (
    <div
      className={cn(
        "flex flex-col overflow-hidden rounded-2xl border-2",
        skipped && "border-dashed border-line bg-transparent",
        !skipped &&
          (done
            ? "border-transparent bg-surface-muted"
            : highlighted
              ? "border-accent bg-surface shadow-md"
              : faded
                ? "border-transparent bg-surface/60"
                : "border-transparent bg-surface"),
      )}
    >
      <div className={cn("flex items-center gap-3 pr-1.5 pl-3.5", highlighted ? "py-3.5" : "py-2")}>
        {skipped ? (
          <span aria-hidden="true" className="flex size-7 flex-none items-center justify-center rounded-full border-2 border-dashed border-line" />
        ) : (
          <CheckButton checked={done} onToggle={onToggle} label={`${done ? "Desmarcar" : "Marcar"} ${block.title}`} />
        )}
        <button type="button" aria-haspopup="dialog" onClick={onOpen} className="flex min-w-0 flex-1 cursor-pointer flex-col gap-0.5 text-left">
          <span className={cn("text-base font-semibold", done && "text-muted line-through", (skipped || faded) && "text-muted")}>{block.title}</span>
          <span className="flex items-center gap-1.5 whitespace-nowrap text-[13px] text-muted">
            {icon && <Icon name={icon} size={14} strokeWidth={2.2} className="flex-none" />}
            {block.time} – {block.end}
            {faded && " · pendiente"}
            {skipped && !block.replacedBy && " · hoy no"}
            {block.extra && !skipped && " · solo hoy"}
          </span>
          {(block.replaces || block.replacedBy) && (
            <span className="truncate text-[13px] text-muted">{block.replaces ? `En lugar de ${block.replaces}` : `Hoy lo reemplaza ${block.replacedBy}`}</span>
          )}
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
      {highlighted && (
        <button type="button" onClick={onOpen} className="flex cursor-pointer items-center justify-between gap-2 bg-accent px-3.5 py-2 text-left text-[13px] font-bold text-white">
          <span className="flex items-center gap-1.5 tracking-wider">
            <span aria-hidden="true" className="size-2 animate-pulse rounded-full bg-white" />
            AHORA
          </span>
          {minutesLeft !== null && <span className="font-semibold">{describeLeft(minutesLeft)}</span>}
        </button>
      )}
    </div>
  );
}

/** "Quedan 25 min" / "Quedan 1 h 10 min" / "Termina ahora". */
function describeLeft(minutes: number): string {
  if (minutes <= 0) return "Termina ahora";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `Quedan ${h > 0 ? `${h} h${m > 0 ? ` ${m} min` : ""}` : `${m} min`}`;
}
