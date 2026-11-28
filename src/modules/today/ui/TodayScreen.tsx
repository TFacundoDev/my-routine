"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useEnglishMinutes } from "@/modules/english";
import { useWorkoutProgress } from "@/modules/gym";
import { useBackupReminder, useDownloadBackup, useSettings, type BlockKind } from "@/modules/settings";
import { useNow } from "@/shared/hooks/use-now";
import { formatClock, formatDayShort, minutesOfDay, todayKey } from "@/shared/lib/dates";
import { newId } from "@/shared/lib/id";
import { Button, Icon, PageHeader, ProgressBar, Sheet, useToast } from "@/shared/ui";
import { useDayLog, useUpdateDay } from "../application/use-day";
import {
  activeBlocks,
  buildDayPlan,
  closingMessage,
  currentBlockId,
  describeMilestone,
  isBlockDone,
  nextMilestone,
  resolveSchedule,
  SCHEDULE_TITLES,
  type PlannedBlock,
} from "../domain/day";
import type { DayLog } from "../domain/day-log";
import { BlockRow, type BlockProgress } from "./BlockRow";
import { CheckinCard } from "./CheckinCard";

const LINKS: Partial<Record<BlockKind, { href: string; tone: "accent" | "gym" }>> = {
  english: { href: "/aprender/ingles", tone: "accent" },
  gym: { href: "/gym", tone: "gym" },
};

export function TodayScreen() {
  const now = useNow();
  const date = todayKey(now);
  const toast = useToast();
  const { data: settings } = useSettings();
  const { data: log } = useDayLog(date);
  const updateDay = useUpdateDay(date);
  const englishMinutes = useEnglishMinutes(date) ?? 0;
  const workout = useWorkoutProgress(date);
  const backup = useBackupReminder();
  const downloadBackup = useDownloadBackup();
  const [optionsFor, setOptionsFor] = useState<PlannedBlock | null>(null);
  const [extraOpen, setExtraOpen] = useState(false);
  const [extraTitle, setExtraTitle] = useState("");
  const [extraTime, setExtraTime] = useState("11:00");

  const schedule = settings ? resolveSchedule(date, settings.calendar.semesterEndsOn) : null;
  const plan = useMemo<PlannedBlock[]>(
    () => (settings && schedule && log ? buildDayPlan(settings.schedules[schedule], log.extraBlocks) : []),
    [settings, schedule, log],
  );
  const skipped = new Set(log?.skippedBlockIds ?? []);
  const counted = activeBlocks(plan, skipped);

  const englishGoal = settings?.goals.englishMinutes ?? 60;
  const progressFor = (kind: BlockKind): BlockProgress | null => {
    if (kind === "english") return { value: Math.min(englishMinutes, englishGoal), max: englishGoal, unit: "min" };
    if (kind === "gym" && workout) return { value: workout.done, max: workout.total, unit: "ejercicios" };
    return null;
  };
  const autoDone = new Set(
    counted.filter((b) => {
      const p = progressFor(b.kind);
      return p !== null && p.max > 0 && p.value >= p.max;
    }).map((b) => b.id),
  );
  const manualDone = new Set(log?.doneBlockIds ?? []);
  const doneCount = counted.filter((b) => isBlockDone(b, manualDone, autoDone)).length;
  const total = counted.length;
  const ranKm = counted.some((b) => b.kind === "run" && isBlockDone(b, manualDone, autoDone)) ? (settings?.goals.runKm ?? 0) : 0;
  const current = currentBlockId(counted, minutesOfDay(now));
  const milestone = settings ? nextMilestone(date, settings.calendar.milestones) : null;

  // Guarda el resumen del día para que Progreso no tenga que recalcularlo.
  const summaryKey = `${doneCount}/${total}/${ranKm}`;
  useEffect(() => {
    if (!log || plan.length === 0) return;
    const s = log.summary;
    if (s && s.done === doneCount && s.total === total && s.ranKm === ranKm) return;
    updateDay.mutate((l) => ({ ...l, summary: { done: doneCount, total, ranKm } }));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- se sincroniza solo cuando cambia el resumen
  }, [summaryKey, log?.id]);

  if (!settings || !log || !schedule) return <p className="pt-10 text-sm text-muted">Cargando…</p>;

  const toggle = (block: PlannedBlock) => {
    const wasDone = isBlockDone(block, manualDone, autoDone);
    if (wasDone && autoDone.has(block.id) && !manualDone.has(block.id)) {
      toast.show({ message: "Se marcó solo al completarlo. Cambialo desde su pestaña." });
      return;
    }
    const previous = log.doneBlockIds;
    updateDay.mutate((l) => ({
      ...l,
      closedAt: null,
      doneBlockIds: wasDone ? l.doneBlockIds.filter((id) => id !== block.id) : [...l.doneBlockIds, block.id],
    }));
    toast.showUndo(`«${block.title}» ${wasDone ? "desmarcado" : "marcado"}`, () =>
      updateDay.mutate((l) => ({ ...l, doneBlockIds: previous })),
    );
  };

  const setCheckin = (patch: Partial<Pick<DayLog, "sleepOk" | "energy">>) => {
    const next = { sleepOk: log.sleepOk, energy: log.energy, ...patch };
    updateDay.mutate((l) => ({ ...l, ...patch }));
    if (next.sleepOk !== null && next.energy !== null) toast.show({ message: "Anotado, ¡buen día!" });
  };

  const setSkipped = (block: PlannedBlock, skip: boolean) => {
    const previous = { skippedBlockIds: log.skippedBlockIds, doneBlockIds: log.doneBlockIds };
    updateDay.mutate((l) => ({
      ...l,
      closedAt: null,
      skippedBlockIds: skip ? [...l.skippedBlockIds, block.id] : l.skippedBlockIds.filter((id) => id !== block.id),
      doneBlockIds: skip ? l.doneBlockIds.filter((id) => id !== block.id) : l.doneBlockIds,
    }));
    setOptionsFor(null);
    toast.showUndo(skip ? `«${block.title}» hoy no` : `«${block.title}» vuelve a hoy`, () =>
      updateDay.mutate((l) => ({ ...l, ...previous })),
    );
  };

  const removeExtra = (block: PlannedBlock) => {
    const previous = log.extraBlocks;
    updateDay.mutate((l) => ({
      ...l,
      extraBlocks: l.extraBlocks.filter((e) => e.id !== block.id),
      doneBlockIds: l.doneBlockIds.filter((id) => id !== block.id),
    }));
    setOptionsFor(null);
    toast.showUndo(`«${block.title}» quitado de hoy`, () => updateDay.mutate((l) => ({ ...l, extraBlocks: previous })));
  };

  const allDone = total > 0 && doneCount === total;
  const closing = closingMessage(doneCount, total);
  const showClosing = allDone || log.closedAt !== null;

  return (
    <div className="flex flex-col gap-2 pb-28">
      <PageHeader
        eyebrow={`${formatDayShort(date)} · ${formatClock(now)}`}
        title="Hoy"
        aside={
          <span className="pb-1 font-display text-[22px] font-bold" aria-label={`${doneCount} de ${total} hechos`}>
            {doneCount}/{total}
          </span>
        }
      />
      <ProgressBar value={doneCount} max={total} label="Avance del día" />

      <div className="mt-2 flex flex-col gap-0.5">
        <span className="text-xs font-semibold text-muted">{SCHEDULE_TITLES[schedule]}</span>
        {milestone && <span className="text-sm">{describeMilestone(milestone)}</span>}
      </div>

      <div className="mt-1 flex flex-col gap-2">
        {(log.sleepOk === null || log.energy === null) && (
          <CheckinCard sleepOk={log.sleepOk} energy={log.energy} onSleep={(ok) => setCheckin({ sleepOk: ok })} onEnergy={(n) => setCheckin({ energy: n })} />
        )}

        {backup.visible && (
          <section aria-label="Aviso de respaldo" className="flex flex-col gap-2 rounded-2xl bg-warn-soft px-3.5 py-3 text-warn-ink">
            <p className="text-sm">
              {backup.daysSinceBackup === null ? (
                "Todavía no guardaste ningún respaldo de tus datos."
              ) : (
                <>
                  <strong>Hace {backup.daysSinceBackup} días</strong> que no guardás un respaldo.
                </>
              )}
            </p>
            <div className="flex gap-2">
              <Button
                variant="primary"
                onClick={() => downloadBackup.mutate(undefined, { onSuccess: (name) => toast.show({ message: `Respaldo descargado: ${name}` }) })}
              >
                Guardar respaldo
              </Button>
              <Button variant="ghost" className="text-warn-ink" onClick={backup.snooze}>
                Después
              </Button>
            </div>
          </section>
        )}

        {plan.map((block) => (
          <BlockRow
            key={block.id}
            block={block}
            done={!skipped.has(block.id) && isBlockDone(block, manualDone, autoDone)}
            skipped={skipped.has(block.id)}
            current={block.id === current}
            progress={progressFor(block.kind)}
            link={LINKS[block.kind] ?? null}
            onToggle={() => toggle(block)}
            onOptions={() => setOptionsFor(block)}
          />
        ))}

        <button
          type="button"
          onClick={() => setExtraOpen(true)}
          className="flex min-h-13 cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line text-[15px] font-semibold text-muted"
        >
          <Icon name="plus" size={18} />
          Agregar algo a hoy
        </button>

        {showClosing ? (
          <section aria-live="polite" className="mt-1 flex flex-col gap-1.5 rounded-2xl bg-ok-soft p-4 text-ok-ink">
            <p className="font-display text-xl font-bold">{closing.title}</p>
            <p className="text-sm">{closing.text}</p>
          </section>
        ) : (
          <Button size="lg" className="mt-1" onClick={() => updateDay.mutate((l) => ({ ...l, closedAt: new Date().toISOString() }))}>
            Cerrar el día
          </Button>
        )}
      </div>

      <Sheet open={optionsFor !== null} onClose={() => setOptionsFor(null)} title={optionsFor?.title ?? ""}>
        {optionsFor && (
          <div className="flex flex-col gap-2">
            {skipped.has(optionsFor.id) ? (
              <SheetAction title="Volver a sumarlo a hoy" text="Vuelve a contar en tu avance." onClick={() => setSkipped(optionsFor, false)} />
            ) : optionsFor.extra ? null : (
              <SheetAction
                title="Hoy no lo hago"
                text="Se deja de contar solo por hoy. Mañana aparece como siempre."
                onClick={() => setSkipped(optionsFor, true)}
              />
            )}
            {optionsFor.extra && (
              <SheetAction title="Quitar de hoy" text="Lo agregaste solo para hoy: se borra de la lista." onClick={() => removeExtra(optionsFor)} />
            )}
            {!optionsFor.extra && (
              <Link href="/ajustes" className="px-1 py-2 text-[13px] text-muted underline">
                ¿Querés cambiarlo para todos los días? Editá tu horario en Ajustes.
              </Link>
            )}
          </div>
        )}
      </Sheet>

      <Sheet open={extraOpen} onClose={() => setExtraOpen(false)} title="Agregar algo a hoy">
        <form
          className="flex flex-col gap-3"
          aria-describedby="extra-hint"
          onSubmit={(e) => {
            e.preventDefault();
            const title = extraTitle.trim();
            if (!title || !/^\d{1,2}:\d{2}$/.test(extraTime)) return;
            updateDay.mutate((l) => ({ ...l, extraBlocks: [...l.extraBlocks, { id: newId(), time: extraTime, title }] }));
            setExtraTitle("");
            setExtraOpen(false);
          }}
        >
          <p id="extra-hint" className="text-[13px] text-muted">
            Un turno, un viaje, una salida. Se suma solo a hoy y cuenta en tu avance.
          </p>
          <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-2">
            <input aria-label="Hora" value={extraTime} onChange={(e) => setExtraTime(e.target.value)} inputMode="numeric" className="h-13 rounded-xl border border-line bg-surface px-3 text-base" />
            <input aria-label="Qué es" value={extraTitle} onChange={(e) => setExtraTitle(e.target.value)} placeholder="Ej. Turno médico" className="h-13 rounded-xl border border-line bg-surface px-3 text-base" />
          </div>
          <Button type="submit" variant="primary" size="lg">
            Agregar a hoy
          </Button>
        </form>
      </Sheet>
    </div>
  );
}

function SheetAction({ title, text, onClick }: { title: string; text: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-14 cursor-pointer flex-col items-start gap-0.5 rounded-2xl border border-line px-3.5 py-3 text-left"
    >
      <span className="text-[15px] font-semibold">{title}</span>
      <span className="text-[13px] text-muted">{text}</span>
    </button>
  );
}
