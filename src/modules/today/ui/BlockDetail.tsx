"use client";

import Link from "next/link";
import { useEnglishDay } from "@/modules/english";
import { useWorkoutSummary } from "@/modules/gym";
import { StudyToday } from "@/modules/learning";
import { choiceDetail, useMealChoices, hasChoice, type Meal } from "@/modules/nutrition";
import { useSettings } from "@/modules/settings";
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
  /** Cambiar lo anotado: la comida elegida o los km. */
  onEdit: (() => void) | null;
}

/** Todo lo de un bloque de Hoy: estado, horario y lo que hiciste (comida, inglés, gym, km). */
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

          {!skipped && <Content block={block} date={date} km={km} firstStudyId={firstStudyId} />}

          <div className="flex flex-col gap-2">
            {onEdit && !skipped && <Button onClick={onEdit}>{block.kind === "run" ? "Cambiar los km" : "Cambiar lo que comí"}</Button>}
            {link && !skipped && (
              <Link href={link.href} className="flex min-h-12 items-center justify-center gap-1.5 rounded-xl bg-inverse px-4 text-[15px] font-semibold text-inverse-ink">
                {link.label}
                <Icon name="chevronRight" size={16} />
              </Link>
            )}
            {!skipped && canMark && (
              <Button variant={done ? "secondary" : link ? "ghost" : "primary"} onClick={onToggle}>
                {done ? "Desmarcar" : "Marcar como hecho"}
              </Button>
            )}
          </div>
        </div>
      )}
    </Sheet>
  );
}

function Content({ block, date, km, firstStudyId }: { block: PlannedBlock; date: string; km: string | null; firstStudyId: string | null }) {
  if (block.kind === "english") return <EnglishContent date={date} />;
  if (block.kind === "gym") return <GymContent date={date} />;
  if (block.kind === "meal") return <MealContent meal={block.meal} date={date} />;
  if (block.kind === "study") return <StudyToday date={date} block={{ id: block.id, first: block.id === firstStudyId }} />;
  if (block.kind === "run") return km ? <Fact label="Corriste" value={km} /> : <Empty text="Todavía no anotaste los km." />;
  return null;
}

function EnglishContent({ date }: { date: string }) {
  const { data: settings } = useSettings();
  const day = useEnglishDay(date, settings?.goals.englishMinutes ?? 60);
  if (!day) return null;
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-[15px] font-semibold">Lo que hiciste</h3>
      {day.done.length === 0 ? (
        <Empty text="Todavía no hiciste ninguna actividad." />
      ) : (
        <ul className="flex flex-col divide-y divide-line-soft rounded-xl bg-bg">
          {day.done.map((a) => (
            <li key={a.key} className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm">
              <span className="font-medium">{a.title}</span>
              <span className="text-muted tabular-nums">{a.minutes} min</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function GymContent({ date }: { date: string }) {
  const workout = useWorkoutSummary(date);
  if (!workout) return <Empty text="Hoy no hay rutina de gym." />;
  const anyDone = workout.exercises.some((e) => e.sets.length > 0);
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-[15px] font-semibold">{workout.focus}</h3>
      {!anyDone && <Empty text="Todavía no anotaste ninguna serie." />}
      <ul className="flex flex-col divide-y divide-line-soft rounded-xl bg-bg">
        {workout.exercises.map((e) => (
          <li key={e.key} className="flex flex-col gap-1 px-3 py-2.5">
            <span className={cn("flex items-center gap-2 text-sm font-medium", e.sets.length === 0 && "text-muted")}>
              {e.complete && <Icon name="check" size={14} strokeWidth={3} className="text-ok" />}
              {e.name}
            </span>
            {e.sets.length > 0 && (
              <span className="flex flex-wrap gap-1.5">
                {e.sets.map((s) => (
                  <span key={s.index} className="rounded-md bg-surface px-1.5 py-0.5 text-xs tabular-nums">
                    {s.kg !== null && s.kg > 0 ? `${String(s.kg).replace(".", ",")} kg × ${s.reps ?? "–"}` : `${s.reps ?? "–"} ${e.measure === "seconds" ? "s" : "reps"}`}
                  </span>
                ))}
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

function MealContent({ meal, date }: { meal: Meal | null; date: string }) {
  const { data: choices = [] } = useMealChoices(date);
  const detail = choiceDetail(choices.find((c) => c.meal === meal && hasChoice(c)));
  if (!detail) return <Empty text="Todavía no elegiste qué comer." />;
  return (
    <section className="flex flex-col gap-1 rounded-xl bg-bg px-3 py-2.5">
      <span className="text-[15px] font-semibold">{detail.name}</span>
      <span className="text-sm text-muted">{detail.protein} g de proteína</span>
      {detail.why && <span className="text-[13px] text-muted">{detail.why}</span>}
    </section>
  );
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
