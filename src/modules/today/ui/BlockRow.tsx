import Link from "next/link";
import { cn } from "@/shared/lib/cn";
import { CheckButton, Icon, ProgressBar } from "@/shared/ui";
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
  /** Dato extra que se muestra junto a la hora (por ejemplo, los km corridos). */
  detail?: string | null;
  /** Es la hora de este bloque: recién ahí se ve el detalle (avance, Ir). */
  current: boolean;
  progress: BlockProgress | null;
  link: { href: string; tone: "accent" | "gym" } | null;
  onToggle: () => void;
  onOptions: () => void;
}

export function BlockRow({ block, done, skipped, detail = null, current, progress, link, onToggle, onOptions }: BlockRowProps) {
  const active = !done && !skipped;
  // Fuera de su horario se ve solo el título y la hora; el detalle aparece cuando llega su hora.
  const expanded = current && active;
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-2xl border-2 py-3 pr-1.5 pl-3.5",
        skipped && "border-dashed border-line bg-transparent",
        !skipped && (done ? "border-transparent bg-surface-muted" : current ? "border-accent bg-surface" : "border-transparent bg-surface"),
      )}
    >
      {skipped ? (
        <span aria-hidden="true" className="flex size-7 flex-none items-center justify-center rounded-full border-2 border-dashed border-line" />
      ) : (
        <CheckButton checked={done} onToggle={onToggle} label={`${done ? "Desmarcar" : "Marcar"} ${block.title}`} />
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        {expanded && <span className="text-[11px] font-bold tracking-wider text-accent">AHORA</span>}
        <span className={cn("text-base font-semibold", done && "text-muted line-through", skipped && "text-muted")}>{block.title}</span>
        <span className="text-[13px] text-muted">
          {block.time} – {block.end}
          {detail && ` · ${detail}`}
          {skipped && " · hoy no"}
          {block.extra && !skipped && " · solo hoy"}
          {progress && expanded && " · se marca solo al completarlo"}
        </span>
        {progress && expanded && (
          <span className="mt-1 flex items-center gap-2">
            <ProgressBar value={progress.value} max={progress.max} tone={link?.tone ?? "accent"} className="flex-1" label={`Avance de ${block.title}`} />
            <span className="text-xs font-semibold">
              {progress.value}/{progress.max} {progress.unit}
            </span>
          </span>
        )}
        {progress?.note && expanded && <span className="text-xs text-muted">{progress.note}</span>}
      </div>
      {link && expanded && (
        <Link
          href={link.href}
          className={cn(
            "rounded-xl px-3.5 py-3 text-[13px] font-semibold",
            link.tone === "gym" ? "bg-gym-soft text-gym-ink" : "bg-accent-soft text-accent-ink",
          )}
        >
          Ir
        </Link>
      )}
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
