"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { categoryLabel, useEnglishDay } from "@/modules/english";
import { useStudyDoneBlocks } from "@/modules/learning";
import { useWorkoutProgress } from "@/modules/gym";
import { hasChoice, MealPicker, useMealChoices, type Meal } from "@/modules/nutrition";
import { BLOCK_ACTIONS, currentStage, isValidEnd, MEAL_SLOTS, padTime, unpadTime, useBackupReminder, useDownloadBackup, useSettings, useUpdateSettings, type BlockKind, type MealSlot } from "@/modules/settings";
import { useNow } from "@/shared/hooks/use-now";
import { formatClock, formatDayShort, minutesOfDay, timeToMinutes, todayKey } from "@/shared/lib/dates";
import { newId } from "@/shared/lib/id";
import { cn } from "@/shared/lib/cn";
import { Button, ChipGroup, Icon, PageHeader, ProgressBar, Sheet, useConfirm, useToast } from "@/shared/ui";
import { useDayLog, useUpdateDay } from "../application/use-day";
import {
  activeBlocks,
  buildDayPlan,
  currentBlockId,
  describeMilestone,
  formatKm,
  isBlockDone,
  parseKm,
  describeDaysLeft,
  nextMilestone,
  upcomingMilestones,
  scheduleForDate,
  type PlannedBlock,
} from "../domain/day";
import { BlockDetail } from "./BlockDetail";
import { BlockRow, type BlockProgress } from "./BlockRow";

const LINKS: Partial<Record<BlockKind, { href: string; tone: "accent" | "gym" }>> = {
  english: { href: "/aprender/ingles", tone: "accent" },
  gym: { href: "/gym", tone: "gym" },
};

export function TodayScreen() {
  const now = useNow();
  const date = todayKey(now);
  const toast = useToast();
  const confirm = useConfirm();
  const { data: settings } = useSettings();
  const updateSettings = useUpdateSettings();
  const [stageOpen, setStageOpen] = useState(false);
  const { data: log } = useDayLog(date);
  const updateDay = useUpdateDay(date);
  const workout = useWorkoutProgress(date);
  const english = useEnglishDay(date, settings?.goals.englishMinutes ?? 60);
  const { data: mealChoices = [] } = useMealChoices(date);
  const [mealFor, setMealFor] = useState<Meal | null>(null);
  const backup = useBackupReminder();
  const downloadBackup = useDownloadBackup();
  const [datesOpen, setDatesOpen] = useState(false);
  const [optionsFor, setOptionsFor] = useState<PlannedBlock | null>(null);
  const [runFor, setRunFor] = useState<PlannedBlock | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const setDetailFor = (block: PlannedBlock | null) => setDetailId(block?.id ?? null);
  const [kmText, setKmText] = useState("");
  const [extraOpen, setExtraOpen] = useState(false);
  const [extraTitle, setExtraTitle] = useState("");
  const [extraTime, setExtraTime] = useState("11:00");
  const [extraEnd, setExtraEnd] = useState("12:00");
  // Bloque del horario que lo agregado reemplaza solo hoy ("" = se suma, no reemplaza nada).
  const [extraReplaces, setExtraReplaces] = useState("");
  // Acción de lo agregado: igual que en tu horario (al reemplazar, arranca con la del bloque original).
  const [extraKind, setExtraKind] = useState<BlockKind>("generic");
  const [extraMeal, setExtraMeal] = useState<MealSlot>("lunch");
  const takeFrom = (block: PlannedBlock) => {
    setExtraTime(block.time);
    setExtraEnd(block.end);
    setExtraKind(block.kind);
    if (block.meal) setExtraMeal(block.meal);
  };
  const openExtra = (replace?: PlannedBlock) => {
    setExtraReplaces(replace?.id ?? "");
    if (replace) takeFrom(replace);
    else setExtraKind("generic");
    setExtraOpen(true);
  };

  const schedule = settings ? scheduleForDate(date, settings) : null;
  const plan = useMemo<PlannedBlock[]>(
    () => (settings && schedule && log ? buildDayPlan(schedule.blocks, log.extraBlocks) : []),
    [settings, schedule, log],
  );
  const skipped = new Set(log?.skippedBlockIds ?? []);
  // Lo que se puede reemplazar hoy: bloques del horario que todavía cuentan.
  const replaceable = plan.filter((b) => !b.extra && !skipped.has(b.id));
  const counted = activeBlocks(plan, skipped);
  // Cada bloque de aprendizaje tiene lo suyo; el primero también se queda con lo anotado sin bloque.
  const studyIds = counted.filter((b) => b.kind === "study").map((b) => b.id);
  const firstStudyId = studyIds[0] ?? null;
  const studyDone = useStudyDoneBlocks(date, studyIds);

  const progressFor = (kind: BlockKind): BlockProgress | null => {
    if (kind === "english" && english) {
      const note = english.missing.length > 0 ? `Falta: ${english.missing.map(categoryLabel).join(", ").toLowerCase()}` : null;
      return { value: Math.min(english.minutes, english.goal), max: english.goal, unit: "min", note, complete: english.complete };
    }
    if (kind === "gym" && workout) {
      return { value: workout.done, max: workout.total, unit: "ejercicios", note: null, complete: workout.total > 0 && workout.done >= workout.total };
    }
    return null;
  };
  // Las comidas se marcan solas cuando anotás qué comiste.
  const mealOf = (block: PlannedBlock): Meal | null => (block.kind === "meal" ? block.meal : null);
  const mealChoice = (block: PlannedBlock) => {
    const meal = mealOf(block);
    return meal ? mealChoices.find((c) => c.meal === meal && hasChoice(c)) : undefined;
  };
  // Se marcan solos: inglés y gym al completarse, comidas al elegir y aprendizaje al anotar qué hiciste.
  const autoDone = new Set(counted.filter((b) => progressFor(b.kind)?.complete || mealChoice(b) || (b.kind === "study" && studyDone?.has(b.id))).map((b) => b.id));
  const manualDone = new Set(log?.doneBlockIds ?? []);
  const doneCount = counted.filter((b) => isBlockDone(b, manualDone, autoDone)).length;
  const total = counted.length;
  const ranKm = counted.some((b) => b.kind === "run" && isBlockDone(b, manualDone, autoDone)) ? (log?.runKm ?? settings?.goals.runKm ?? 0) : 0;
  const current = currentBlockId(counted, minutesOfDay(now));
  const milestone = settings ? nextMilestone(date, settings.calendar.milestones) : null;
  const upcoming = settings ? upcomingMilestones(date, settings.calendar.milestones) : [];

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

  /**
   * Bloques que se marcan solos y no a mano: aprendizaje (al anotar qué hiciste) e inglés o gym
   * mientras tengan algo por completar. Un gym sin ejercicios ese día se puede marcar a mano.
   */
  const completesItself = (block: PlannedBlock) => {
    if (block.kind === "study") return true;
    const progress = progressFor(block.kind);
    return progress !== null && progress.max > 0 && !progress.complete;
  };
  const nowMinutes = minutesOfDay(now);

  const toggle = (block: PlannedBlock) => {
    // Una comida se marca anotando qué comiste.
    const meal = mealOf(block);
    if (meal) {
      setMealFor(meal);
      return;
    }
    const wasDone = isBlockDone(block, manualDone, autoDone);
    if (wasDone && autoDone.has(block.id) && !manualDone.has(block.id)) {
      toast.show({ message: "Se marcó solo al completarlo. Cambialo desde su pestaña." });
      return;
    }
    // Inglés, gym y aprendizaje no se marcan a mano: se completan haciendo lo que falta.
    if (!wasDone && completesItself(block)) {
      setDetailFor(block);
      toast.show({ message: "Se marca solo cuando completás lo que falta." });
      return;
    }
    // Al marcar Correr se preguntan los km, con la meta ya escrita.
    if (block.kind === "run" && !wasDone) {
      openRunSheet(block);
      return;
    }
    const previous = { doneBlockIds: log.doneBlockIds, runKm: log.runKm };
    updateDay.mutate((l) => ({
      ...l,
      doneBlockIds: wasDone ? l.doneBlockIds.filter((id) => id !== block.id) : [...l.doneBlockIds, block.id],
      runKm: block.kind === "run" && wasDone ? null : l.runKm,
    }));
    toast.showUndo(`«${block.title}» ${wasDone ? "desmarcado" : "marcado"}`, () => updateDay.mutate((l) => ({ ...l, ...previous })));
  };

  const openRunSheet = (block: PlannedBlock) => {
    setKmText(String(log.runKm ?? settings.goals.runKm).replace(".", ","));
    setOptionsFor(null);
    setRunFor(block);
  };

  const saveRun = (block: PlannedBlock, km: number) => {
    const previous = { doneBlockIds: log.doneBlockIds, runKm: log.runKm };
    updateDay.mutate((l) => ({
      ...l,
      runKm: km,
      doneBlockIds: l.doneBlockIds.includes(block.id) ? l.doneBlockIds : [...l.doneBlockIds, block.id],
    }));
    setRunFor(null);
    toast.showUndo(`Corriste ${formatKm(km)}`, () => updateDay.mutate((l) => ({ ...l, ...previous })));
  };

  const setSkipped = (block: PlannedBlock, skip: boolean) => {
    const previous = { skippedBlockIds: log.skippedBlockIds, doneBlockIds: log.doneBlockIds };
    updateDay.mutate((l) => ({
      ...l,
      skippedBlockIds: skip ? [...l.skippedBlockIds, block.id] : l.skippedBlockIds.filter((id) => id !== block.id),
      doneBlockIds: skip ? l.doneBlockIds.filter((id) => id !== block.id) : l.doneBlockIds,
    }));
    setOptionsFor(null);
    toast.showUndo(skip ? `«${block.title}» hoy no` : `«${block.title}» vuelve a hoy`, () =>
      updateDay.mutate((l) => ({ ...l, ...previous })),
    );
  };

  const removeExtra = async (block: PlannedBlock) => {
    setOptionsFor(null);
    if (!(await confirm({ title: `¿Quitar «${block.title}» de hoy?`, confirmLabel: "Quitar" }))) return;
    const previous = { extraBlocks: log.extraBlocks, skippedBlockIds: log.skippedBlockIds };
    // Si reemplazaba a un bloque del horario, ese vuelve a su lugar.
    const replaced = log.extraBlocks.find((e) => e.id === block.id)?.replaces;
    updateDay.mutate((l) => ({
      ...l,
      extraBlocks: l.extraBlocks.filter((e) => e.id !== block.id),
      doneBlockIds: l.doneBlockIds.filter((id) => id !== block.id),
      skippedBlockIds: replaced ? l.skippedBlockIds.filter((id) => id !== replaced) : l.skippedBlockIds,
    }));
    setOptionsFor(null);
    toast.showUndo(`«${block.title}» quitado de hoy`, () => updateDay.mutate((l) => ({ ...l, ...previous })));
  };

  const allDone = total > 0 && doneCount === total;

  return (
    <div className="flex flex-col gap-2 pb-44 lg:pb-28">
      <PageHeader
        eyebrow={`${formatDayShort(date)} · ${formatClock(now)}`}
        title="Hoy"
        aside={
          <span
            className={cn("flex items-center gap-1 pb-1 font-display text-[22px] font-bold lg:hidden", allDone && "text-ok")}
            aria-label={`${doneCount} de ${total} hechos`}
          >
            {allDone && <Icon name="check" size={20} strokeWidth={3} />}
            {doneCount}/{total}
          </span>
        }
      />
      {/* En la compu: la lista a la izquierda y el avance, el horario y las fechas en un panel a la derecha. */}
      <div className="flex flex-col gap-2 lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start lg:gap-6">
      <aside className="flex flex-col gap-2 lg:sticky lg:top-6 lg:order-2 lg:rounded-2xl lg:bg-surface lg:p-4">
      {/* Resumen del día, solo en la compu: cuánto llevás y qué toca ahora. */}
      <div className="hidden flex-col gap-0.5 lg:flex">
        <span className="text-[13px] font-medium text-muted">Avance de hoy</span>
        <span className="font-display text-[28px] font-bold leading-tight">
          {doneCount} <span className="text-[15px] font-medium text-muted">de {total} hechos</span>
        </span>
      </div>
      <ProgressBar value={doneCount} max={total} label="Avance del día" className="h-2.5" />
      {(() => {
        const now = counted.find((b) => b.id === current);
        return now && !isBlockDone(now, manualDone, autoDone) ? (
          <p className="hidden text-sm lg:block">
            <span className="text-[11px] font-bold tracking-wider text-accent">AHORA </span>
            {now.title}
          </p>
        ) : null;
      })()}

      <div className="mt-2 flex flex-col gap-0.5">
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => setStageOpen(true)}
          className="-ml-1 flex min-h-9 cursor-pointer items-center gap-1 self-start rounded-lg px-1 text-left text-xs font-semibold text-muted"
        >
          {schedule.key === "weekend" ? `Fin de semana · etapa: ${currentStage(settings).name}` : `Etapa: ${schedule.title}`}
          <Icon name="chevronDown" size={14} />
          <span className="sr-only">Cambiar de etapa</span>
        </button>
        {milestone && (
          <button
            type="button"
            aria-expanded={datesOpen}
            aria-controls="upcoming-dates"
            onClick={() => setDatesOpen((o) => !o)}
            className="-ml-1 flex min-h-9 cursor-pointer items-center gap-1 self-start rounded-lg px-1 text-left text-sm lg:hidden"
          >
            {describeMilestone(milestone)}
            <Icon name={datesOpen ? "chevronUp" : "chevronDown"} size={16} className="text-muted lg:hidden" />
            <span className="sr-only">{datesOpen ? "Ocultar próximas fechas" : "Ver próximas fechas"}</span>
          </button>
        )}
        {/* En la compu las próximas fechas se ven siempre; en el celular se despliegan. */}
        {upcoming.length > 0 && <span className="mt-2 hidden text-xs font-semibold text-muted lg:block">Próximas fechas</span>}
        {upcoming.length > 0 && (
          <ul id="upcoming-dates" aria-label="Próximas fechas" className={cn("mt-1 flex-col gap-1.5 rounded-2xl bg-surface p-3 lg:flex lg:bg-bg", datesOpen ? "flex" : "hidden")}>
            {upcoming.map((m) => (
              <li key={`${m.date}-${m.time}-${m.label}`} className="flex flex-col gap-0.5 text-sm">
                <span className="flex items-baseline justify-between gap-3">
                  <span className="text-muted">
                    {formatDayShort(m.date)}
                    {m.time && ` · ${m.time} h`}
                  </span>
                  <span className="flex-none text-[13px] font-semibold text-muted">{describeDaysLeft(m.days)}</span>
                </span>
                <span className="min-w-0">{m.label}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      </aside>

      <div className="mt-1 flex flex-col gap-2 lg:order-1 lg:mt-0">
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

        {plan.length === 0 && (
          <section className="flex flex-col gap-2 rounded-2xl bg-surface px-4 py-3.5">
            <p className="text-[15px] font-semibold">{schedule.key === "weekend" ? "No armaste nada para el fin de semana." : "Todavía no armaste tu horario."}</p>
            <p className="text-sm text-muted">Agregá los bloques de tu día (comidas, gym, inglés, estudio…) y acá los vas marcando.</p>
            <Link href="/ajustes#schedule" className="self-start text-sm font-semibold text-accent">
              Armar mi horario
            </Link>
          </section>
        )}

        {/* Lo reemplazado por otra cosa solo hoy no se muestra: vuelve si quitás lo que lo reemplaza. */}
        {plan
          .filter((block) => !block.replacedBy)
          .map((block) => (
          <BlockRow
            key={block.id}
            block={block}
            done={!skipped.has(block.id) && isBlockDone(block, manualDone, autoDone)}
            skipped={skipped.has(block.id)}
            current={block.id === current}
            past={(timeToMinutes(block.end) ?? 0) <= nowMinutes && (timeToMinutes(block.end) ?? 0) > (timeToMinutes(block.time) ?? 0)}
            minutesLeft={block.id === current ? Math.max(0, (timeToMinutes(block.end) ?? nowMinutes) - nowMinutes) : null}
            onToggle={() => toggle(block)}
            onOpen={() => setDetailFor(block)}
            onOptions={() => setOptionsFor(block)}
          />
        ))}

        <button
          type="button"
          onClick={() => openExtra()}
          className="flex min-h-13 cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line text-[15px] font-semibold text-muted"
        >
          <Icon name="plus" size={18} />
          Agregar algo a hoy
        </button>

        {allDone && (
          <section aria-live="polite" className="mt-1 flex flex-col gap-1.5 rounded-2xl bg-ok-soft p-4 text-ok-ink">
            <p className="font-display text-xl font-bold">Día completo</p>
            <p className="text-sm">Hiciste todo lo que te propusiste. Eso es constancia.</p>
          </section>
        )}
      </div>
      </div>

      <Sheet open={optionsFor !== null} onClose={() => setOptionsFor(null)} title={optionsFor?.title ?? ""}>
        {optionsFor && (
          <div className="flex flex-col gap-2">
            {skipped.has(optionsFor.id) ? (
              <SheetAction title="Volver a sumarlo a hoy" text="Vuelve a contar en tu avance." onClick={() => setSkipped(optionsFor, false)} />
            ) : optionsFor.extra ? null : (
              <>
                <SheetAction
                  title="Hoy no lo hago"
                  text="Se deja de contar solo por hoy. Mañana aparece como siempre."
                  onClick={() => setSkipped(optionsFor, true)}
                />
                <SheetAction
                  title="Reemplazarlo solo hoy"
                  text="Ponés otra cosa en su horario. Mañana vuelve como siempre."
                  onClick={() => {
                    setOptionsFor(null);
                    openExtra(optionsFor);
                  }}
                />
              </>
            )}
            {optionsFor.kind === "run" && manualDone.has(optionsFor.id) && !skipped.has(optionsFor.id) && (
              <SheetAction title="Cambiar los km" text={`Anotaste ${formatKm(log.runKm ?? settings.goals.runKm)}.`} onClick={() => openRunSheet(optionsFor)} />
            )}
            {optionsFor.extra && (
              <SheetAction
                title="Quitar de hoy"
                text={optionsFor.replaces ? `Se borra y «${optionsFor.replaces}» vuelve a su lugar.` : "Lo agregaste solo para hoy: se borra de la lista."}
                onClick={() => removeExtra(optionsFor)}
              />
            )}
            {!optionsFor.extra && (
              <Link href="/ajustes" className="px-1 py-2 text-[13px] text-muted underline">
                ¿Querés cambiarlo para todos los días? Editá tu horario en Ajustes.
              </Link>
            )}
          </div>
        )}
      </Sheet>

      <Sheet open={stageOpen} onClose={() => setStageOpen(false)} title="¿En qué etapa estás?">
        <div className="flex flex-col gap-2">
          {settings.stages.map((stage) => {
            const active = stage.id === currentStage(settings).id;
            return (
              <button
                key={stage.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setStageOpen(false);
                  if (active) return;
                  const previous = settings.activeStageId;
                  updateSettings.mutate((s) => ({ ...s, activeStageId: stage.id }));
                  toast.showUndo(`Etapa: ${stage.name}`, () => updateSettings.mutate((s) => ({ ...s, activeStageId: previous })));
                }}
                className={cn(
                  "flex min-h-13 cursor-pointer items-center justify-between gap-3 rounded-2xl border px-3.5 py-3 text-left",
                  active ? "border-accent bg-accent-soft text-accent-ink" : "border-line",
                )}
              >
                <span className="text-[15px] font-semibold">{stage.name}</span>
                {active && <Icon name="check" size={18} />}
              </button>
            );
          })}
          <Link href="/ajustes" className="px-1 py-2 text-[13px] text-muted underline">
            Editar etapas
          </Link>
        </div>
      </Sheet>

      {(() => {
        const block = plan.find((b) => b.id === detailId) ?? null;
        const isDone = block ? !skipped.has(block.id) && isBlockDone(block, manualDone, autoDone) : false;
        const linkTarget = block ? LINKS[block.kind] : undefined;
        const meal = block ? mealOf(block) : null;
        return (
          <BlockDetail
            block={block}
            date={date}
            done={isDone}
            skipped={block ? skipped.has(block.id) : false}
            current={block?.id === current}
            progress={block ? progressFor(block.kind) : null}
            tone={linkTarget?.tone ?? "accent"}
            km={block?.kind === "run" && block && manualDone.has(block.id) ? formatKm(log.runKm ?? settings.goals.runKm) : null}
            link={linkTarget ? { href: linkTarget.href, label: block?.kind === "gym" ? "Ir a Gym" : "Ir a Inglés" } : null}
            onClose={() => setDetailFor(null)}
            canMark={block ? isDone || !completesItself(block) : false}
            firstStudyId={firstStudyId}
            onToggle={() => {
              if (!block) return;
              setDetailFor(null);
              toggle(block);
            }}
            onEdit={
              meal
                ? () => {
                    setDetailFor(null);
                    setMealFor(meal);
                  }
                : block?.kind === "run" && isDone
                  ? () => {
                      setDetailFor(null);
                      openRunSheet(block);
                    }
                  : null
            }
          />
        );
      })()}

      <MealPicker date={date} meal={mealFor} onClose={() => setMealFor(null)} />

      <Sheet open={runFor !== null} onClose={() => setRunFor(null)} title="¿Cuántos km corriste?">
        {runFor && (
          <form
            className="flex flex-col gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              const km = parseKm(kmText);
              if (km !== null) saveRun(runFor, km);
            }}
          >
            <label className="flex items-center gap-2">
              <input
                aria-label="Kilómetros"
                value={kmText}
                onChange={(e) => setKmText(e.target.value)}
                inputMode="decimal"
                className="h-13 w-28 rounded-xl border border-line bg-surface px-3 text-xl font-semibold"
              />
              <span className="text-base text-muted">km</span>
            </label>
            {kmText.trim() !== "" && parseKm(kmText) === null && <p className="text-[13px] text-warn-ink">Escribí un número, por ejemplo 2,5.</p>}
            <Button type="submit" variant="primary" size="lg" disabled={parseKm(kmText) === null}>
              Listo
            </Button>
          </form>
        )}
      </Sheet>

      <Sheet open={extraOpen} onClose={() => setExtraOpen(false)} title={extraReplaces ? "Reemplazar solo hoy" : "Agregar algo a hoy"}>
        <form
          className="flex flex-col gap-3"
          aria-describedby="extra-hint"
          onSubmit={(e) => {
            e.preventDefault();
            const title = extraTitle.trim();
            const time = unpadTime(extraTime);
            const end = unpadTime(extraEnd);
            if (!title || !/^\d{1,2}:\d{2}$/.test(time) || !isValidEnd(time, end)) return;
            const replaces = extraReplaces || undefined;
            updateDay.mutate((l) => ({
              ...l,
              extraBlocks: [
                ...l.extraBlocks,
                {
                  id: newId(),
                  time,
                  end,
                  title,
                  ...(replaces ? { replaces } : {}),
                  ...(extraKind !== "generic" ? { kind: extraKind } : {}),
                  ...(extraKind === "meal" ? { meal: extraMeal } : {}),
                },
              ],
              // Lo reemplazado deja de contar hoy (y si estaba tildado, se destilda).
              skippedBlockIds: replaces && !l.skippedBlockIds.includes(replaces) ? [...l.skippedBlockIds, replaces] : l.skippedBlockIds,
              doneBlockIds: replaces ? l.doneBlockIds.filter((id) => id !== replaces) : l.doneBlockIds,
            }));
            setExtraTitle("");
            setExtraReplaces("");
            setExtraOpen(false);
          }}
        >
          <p id="extra-hint" className="text-[13px] text-muted">
            Un turno, un viaje, una salida. Es solo para hoy: mañana tu horario vuelve a ser el de siempre.
          </p>
          <input aria-label="Qué es" value={extraTitle} onChange={(e) => setExtraTitle(e.target.value)} placeholder="Ej. Turno médico" className="h-13 rounded-xl border border-line bg-surface px-3 text-base" />
          <div className="grid grid-cols-2 gap-2">
            <label className="flex flex-col gap-1 text-[13px] text-muted">
              Desde
              <input type="time" value={padTime(extraTime)} onChange={(e) => setExtraTime(e.target.value)} className="h-13 rounded-xl border border-line bg-surface px-3 text-base text-ink" />
            </label>
            <label className="flex flex-col gap-1 text-[13px] text-muted">
              Hasta
              <input type="time" value={padTime(extraEnd)} onChange={(e) => setExtraEnd(e.target.value)} className="h-13 rounded-xl border border-line bg-surface px-3 text-base text-ink" />
            </label>
          </div>
          {!isValidEnd(unpadTime(extraTime), unpadTime(extraEnd)) && <p className="text-[13px] text-warn-ink">La hora de fin tiene que ser después del inicio.</p>}
          <label className="flex flex-col gap-1 text-[13px] text-muted">
            ¿Reemplaza algo de tu horario?
            <select
              value={extraReplaces}
              onChange={(e) => {
                const block = replaceable.find((b) => b.id === e.target.value);
                setExtraReplaces(e.target.value);
                if (block) takeFrom(block);
              }}
              className="h-13 rounded-xl border border-line bg-surface px-3 text-base text-ink"
            >
              <option value="">No, se suma a lo de hoy</option>
              {replaceable.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title} · {b.time} – {b.end}
                </option>
              ))}
            </select>
          </label>
          {extraReplaces && <p className="-mt-1 text-[13px] text-muted">Ese bloque no cuenta hoy. Si quitás lo nuevo, vuelve a su lugar.</p>}
          <ChipGroup label="Qué acción tiene" value={extraKind} onChange={setExtraKind} columns={3} options={BLOCK_ACTIONS.map((a) => ({ value: a.value, label: a.value === "generic" ? "Común" : a.label }))} />
          <p className="-mt-1 text-[13px] text-muted">{BLOCK_ACTIONS.find((a) => a.value === extraKind)?.hint}</p>
          {extraKind === "meal" && <ChipGroup label="Qué comida" value={extraMeal} onChange={setExtraMeal} columns={3} options={MEAL_SLOTS} />}
          <Button type="submit" variant="primary" size="lg">
            {extraReplaces ? "Reemplazar solo hoy" : "Agregar a hoy"}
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
