import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { CheckButton, Icon, TONES } from "@/shared/ui";
import type { PlannedBlock } from "../domain/day";
import { blockStyle } from "./block-style";

interface BlockRowProps {
  block: PlannedBlock;
  title: string;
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

/** Tarjeta del bloque: su casilla (con el ícono de la sección, y llena de su color al marcarla), nombre y horario. */
export function BlockRow({ block, title, done, skipped, current, past = false, minutesLeft = null, onToggle, onOpen, onOptions }: BlockRowProps) {
  const highlighted = current && !done && !skipped;
  const faded = past && !done && !skipped && !current;
  const { tone, icon } = blockStyle(block);
  return (
    <div
      className={cn(
        "flex flex-col overflow-hidden rounded-2xl border-2 transition-colors duration-300",
        skipped && "border-dashed border-line bg-transparent",
        !skipped &&
          (done
            ? "border-transparent bg-surface-muted"
            : highlighted
              ? cn(TONES[tone].border, "bg-surface")
              : faded
                ? "border-transparent bg-surface/60"
                : "border-transparent bg-surface"),
      )}
    >
      <div className={cn("flex items-center gap-3 pr-1.5 pl-3.5", highlighted ? "py-3.5" : "py-2")}>
        {skipped ? (
          <span aria-hidden="true" className="flex size-7 flex-none items-center justify-center rounded-full border-2 border-dashed border-line" />
        ) : (
          <CheckButton
            tone={tone}
            icon={icon}
            checked={done}
            onToggle={onToggle}
            label={done ? t("Unmark {name}", { name: block.title }) : t("Mark {name}", { name: block.title })}
          />
        )}
        <button type="button" aria-haspopup="dialog" onClick={onOpen} className="flex min-w-0 flex-1 cursor-pointer flex-col gap-0.5 text-left">
          <span className={cn("text-base font-semibold", done && "text-muted line-through", (skipped || faded) && "text-muted")}>{title}</span>
          <span className="flex items-center gap-1.5 whitespace-nowrap text-[13px] text-muted">
            {block.time} – {block.end}
            {skipped && ` · ${t("not today")}`}
            {block.extra && !skipped && ` · ${t("just today")}`}
          </span>
        </button>
        <button
          type="button"
          aria-label={t("Options for {title}", { title: block.title })}
          aria-haspopup="dialog"
          onClick={onOptions}
          className="flex size-11 flex-none cursor-pointer items-center justify-center rounded-xl text-muted"
        >
          <Icon name="more" size={20} strokeWidth={3} />
        </button>
      </div>
      {highlighted && (
        <button
          type="button"
          onClick={onOpen}
          className={cn("flex cursor-pointer items-center justify-between gap-2 px-3.5 py-2 text-left text-[13px] font-bold", TONES[tone].solid)}
        >
          <span className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-2 animate-pulse rounded-full bg-current" />
            {t("Now")}
          </span>
          {minutesLeft !== null && <span className="font-semibold">{describeLeft(minutesLeft)}</span>}
        </button>
      )}
    </div>
  );
}

/** "Quedan 25 min" / "Quedan 1 h 10 min" / "Termina ahora". */
function describeLeft(minutes: number): string {
  if (minutes <= 0) return t("Ends now");
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return t("{time} left", { time: [h > 0 && `${h} h`, m > 0 && `${m} min`].filter(Boolean).join(" ") });
}
