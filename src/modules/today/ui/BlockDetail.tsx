"use client";

import Link from "next/link";
import { ActivitiesPanel } from "@/modules/english";
import { WorkoutToday } from "@/modules/gym";
import { StudyToday } from "@/modules/learning";
import { MealOptions } from "@/modules/nutrition";
import { cn } from "@/shared/lib/cn";
import { Button, Icon, ProgressBar, Sheet } from "@/shared/ui";
import type { PlannedBlock } from "../domain/day";
import type { BlockProgress } from "./BlockRow";

interface BlockDetailProps {
  block: PlannedBlock | null;
  date: string;
  done: boolean;
  skipped: boolean;
  /** Avance de inglés o gym: cuánto llevás y qué falta. */
  progress: BlockProgress | null;
  tone: "accent" | "gym";
  current: boolean;
  /** Km anotados si el bloque es de correr y está hecho. */
  km: string | null;
  link: { href: string; label: string } | null;
  onClose: () => void;
  /** Se puede marcar o desmarcar a mano (inglés, gym y aprendizaje se marcan solos al completarse). */
  canMark: boolean;
  /** Primer bloque de aprendizaje del día: se queda con lo anotado sin bloque (lo de antes). */
  firstStudyId: string | null;
  onToggle: () => void;
  /** Cambiar los km anotados. */
  onEdit: (() => void) | null;
}

/** Todo lo de un bloque de Hoy, para completarlo ahí mismo: elegir la comida, marcar inglés, anotar el gym o lo que estudiaste. */
export function BlockDetail({ block, date, done, skipped, current, progress, tone, km, link, canMark, firstStudyId, onClose, onToggle, onEdit }: BlockDetailProps) {
  return (
    <Sheet open={block !== null} onClose={onClose} title={block?.title ?? ""}>
      {block && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2 text-[13px]">
            <span className="rounded-full bg-bg px-2.5 py-1 font-semibold tabular-nums">
              {block.time} – {block.end}
            </span>
            <span
              className={cn(
                "rounded-full px-2.5 py-1 font-semibold",
                skipped ? "bg-bg text-muted" : done ? "bg-ok-soft text-ok-ink" : current ? "bg-accent-soft text-accent-ink" : "bg-bg text-muted",
              )}
            >
              {skipped ? "Hoy no" : done ? "Hecho" : current ? "Ahora" : "Pendiente"}
            </span>
            {block.extra && <span className="rounded-full bg-bg px-2.5 py-1 font-semibold text-muted">Solo hoy</span>}
          </div>
          {block.replaces && (
            <p className="text-[13px] text-muted">
              Hoy va en lugar de <span className="font-semibold text-ink">{block.replaces}</span>. Si lo quitás desde su menú «…», {block.replaces} vuelve a su lugar.
            </p>
          )}

          {progress && !skipped && (
            <section className="flex flex-col gap-1.5">
              <div className="flex items-center gap-2">
                <ProgressBar value={progress.value} max={progress.max} tone={tone} className="flex-1" label={`Avance de ${block.title}`} />
                <span className="text-sm font-semibold tabular-nums">
                  {progress.value}/{progress.max} {progress.unit}
                </span>
              </div>
              {progress.note && <p className="text-[13px] text-muted">{progress.note}</p>}
              {!progress.complete && <p className="text-[13px] font-semibold text-accent">Se marca solo cuando completás lo que falta.</p>}
            </section>
          )}

          {!skipped && <Content block={block} date={date} km={km} firstStudyId={firstStudyId} onClose={onClose} />}

          <div className="flex flex-col gap-2">
            {onEdit && !skipped && <Button onClick={onEdit}>Cambiar los km</Button>}
            {!skipped && canMark && (
              <Button variant={done ? "secondary" : "primary"} onClick={onToggle}>
                {done ? "Desmarcar" : "Marcar como hecho"}
              </Button>
            )}
            {link && (
              <Link href={link.href} className="flex min-h-11 items-center justify-center gap-1 text-sm font-semibold text-accent">
                {link.label}
                <Icon name="chevronRight" size={16} />
              </Link>
            )}
          </div>
        </div>
      )}
    </Sheet>
  );
}

function Content({ block, date, km, firstStudyId, onClose }: { block: PlannedBlock; date: string; km: string | null; firstStudyId: string | null; onClose: () => void }) {
  if (block.kind === "english") return <ActivitiesPanel />;
  if (block.kind === "gym") return <WorkoutToday date={date} />;
  if (block.kind === "meal" && block.meal) return <MealOptions date={date} meal={block.meal} onDone={onClose} />;
  if (block.kind === "study") return <StudyToday date={date} block={{ id: block.id, first: block.id === firstStudyId }} />;
  if (block.kind === "run") return km ? <Fact label="Corriste" value={km} /> : <Empty text="Todavía no anotaste los km." />;
  return null;
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between rounded-xl bg-bg px-3 py-2.5">
      <span className="text-sm text-muted">{label}</span>
      <span className="font-display text-xl font-bold">{value}</span>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <p className="text-sm text-muted">{text}</p>;
}
