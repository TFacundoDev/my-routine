"use client";

import Link from "next/link";
import { ActivitiesPanel } from "@/modules/english";
import { WorkoutToday } from "@/modules/gym";
import { StudyToday } from "@/modules/learning";
import { MealOptions } from "@/modules/nutrition";
import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { Button, Icon, ProgressBar, Sheet, TONES } from "@/shared/ui";
import type { BlockProgress, PlannedBlock } from "../domain/day";
import { blockStyle } from "./block-style";

interface BlockDetailProps {
  block: PlannedBlock | null;
  title: string;
  date: string;
  done: boolean;
  skipped: boolean;
  /** Avance de inglés o gym: cuánto llevás y qué falta. */
  progress: BlockProgress | null;
  current: boolean;
  /** Km anotados si el bloque es de correr y está hecho. */
  km: string | null;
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
export function BlockDetail({ block, title, date, done, skipped, current, progress, km, canMark, firstStudyId, onClose, onToggle, onEdit }: BlockDetailProps) {
  const { tone, link } = block ? blockStyle(block) : { tone: "neutral" as const, link: undefined };
  return (
    <Sheet open={block !== null} onClose={onClose} title={title} focusField={false}>
      {block && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2 text-[13px]">
            <span className="rounded-full bg-bg px-2.5 py-1 font-semibold tabular-nums">
              {block.time} – {block.end}
            </span>
            <span
              className={cn(
                "rounded-full px-2.5 py-1 font-semibold",
                skipped ? "bg-bg text-muted" : done ? "bg-ok-soft text-ok-ink" : current ? TONES[tone].soft : "bg-bg text-muted",
              )}
            >
              {skipped ? t("Not today") : done ? t("Done|status") : current ? t("Now") : t("To do")}
            </span>
            {block.extra && <span className="rounded-full bg-bg px-2.5 py-1 font-semibold text-muted">{t("Just today")}</span>}
          </div>
          {block.replaces && <p className="text-[13px] text-muted">{t("Today it replaces {name}. Remove it from its “…” menu and it comes back.", { name: block.replaces })}</p>}

          {progress && !skipped && (
            <section className="flex flex-col gap-1.5">
              <div className="flex items-center gap-2">
                <ProgressBar value={progress.value} max={progress.max} tone={tone} className="flex-1" label={t("Progress in {title}", { title: block.title })} />
                <span className="text-sm font-semibold tabular-nums">
                  {progress.value}/{progress.max} {progress.unit}
                </span>
              </div>
            </section>
          )}

          {!skipped && <Content block={block} date={date} km={km} firstStudyId={firstStudyId} onClose={onClose} />}

          <div className="flex flex-col gap-2">
            {onEdit && !skipped && <Button onClick={onEdit}>{t("Change the km")}</Button>}
            {!skipped && canMark && (
              <Button variant={done ? "secondary" : "primary"} onClick={onToggle}>
                {done ? t("Unmark") : t("Mark as done")}
              </Button>
            )}
            {link && (
              <Link href={link.href} className={cn("flex min-h-11 items-center justify-center gap-1 text-sm font-semibold", TONES[tone].text)}>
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
  if (block.kind === "english") return <ActivitiesPanel inset />;
  if (block.kind === "gym") return <WorkoutToday date={date} />;
  if (block.kind === "meal" && block.meal) return <MealOptions date={date} meal={block.meal} onDone={onClose} />;
  if (block.kind === "study") return <StudyToday date={date} block={{ id: block.id, first: block.id === firstStudyId }} />;
  if (block.kind === "run") return km ? <Fact label={t("You ran")} value={km} /> : <Empty text={t("No km logged yet.")} />;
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
