import { currentStage, resolveEnds, stageBlocks, type Block, type BlockKind, type MealSlot, type Milestone, type Settings } from "@/modules/settings";
import { daysBetween, isWeekend, timeToMinutes, weekdayIndex, weekdayLong, type DateKey } from "@/shared/lib/dates";
import type { DaySummary, ExtraBlock } from "./day-log";

export interface DaySchedule {
  key: "stage" | "weekend";
  title: string;
  blocks: Block[];
}

/**
 * Qué horario corresponde a una fecha:
 * - de lunes a viernes, el de la etapa activa (si es por día, el de ese día);
 * - el sábado, el de la etapa solo si es por día y tiene bloques; si no, finde;
 * - el domingo, finde.
 */
export function scheduleForDate(date: DateKey, settings: Pick<Settings, "schedules" | "stages" | "activeStageId">): DaySchedule {
  const weekday = weekdayIndex(date);
  const stage = currentStage(settings);
  const blocks = weekday <= 5 ? stageBlocks(stage, weekday) : [];
  if (!isWeekend(date) || blocks.length > 0) {
    const day = stage.perDay ? ` · ${weekdayLong(date).toLowerCase()}` : "";
    return { key: "stage", title: `${stage.name}${day}`, blocks };
  }
  return {
    key: "weekend",
    title: "Fin de semana",
    blocks: settings.schedules.weekend,
  };
}

/** Fechas importantes desde hoy en adelante, de la más cercana a la más lejana. */
export function upcomingMilestones(date: DateKey, milestones: Milestone[]): Array<{ date: DateKey; time: string | null; label: string; days: number }> {
  return milestones
    .filter((m) => m.date >= date)
    .sort((a, b) => a.date.localeCompare(b.date) || (timeToMinutes(a.time ?? "") ?? 24 * 60) - (timeToMinutes(b.time ?? "") ?? 24 * 60))
    .map((m) => ({
      date: m.date,
      time: m.time ?? null,
      label: m.label,
      days: daysBetween(date, m.date),
    }));
}

export function nextMilestone(date: DateKey, milestones: Milestone[]): { label: string; days: number } | null {
  const first = upcomingMilestones(date, milestones)[0];
  return first ? { label: first.label, days: first.days } : null;
}

/** "hoy", "mañana" o "en N días". */
export function describeDaysLeft(days: number): string {
  if (days === 0) return "hoy";
  if (days === 1) return "mañana";
  return `en ${days} días`;
}

export function describeMilestone(m: { label: string; days: number }): string {
  if (m.days === 0) return `Hoy: ${m.label}`;
  if (m.days === 1) return `${m.label}: mañana`;
  return `${m.label} en ${m.days} días`;
}

export interface PlannedBlock {
  id: string;
  time: string;
  /** Hora de fin: la cargada o, si no, cuando empieza el siguiente. */
  end: string;
  title: string;
  kind: BlockKind;
  /** Solo en bloques de comida: cuál comida es. */
  meal: MealSlot | null;
  extra: boolean;
  /** Agregado que reemplaza a otro: el título del reemplazado. */
  replaces: string | null;
  /** Bloque del horario reemplazado hoy: el título de lo que va en su lugar. */
  replacedBy: string | null;
}

/** Todos los bloques del horario más los agregados para hoy, ordenados por hora. */
export function buildDayPlan(blocks: Block[], extras: ExtraBlock[]): PlannedBlock[] {
  const base = blocks.map((b) => ({
    id: b.id,
    time: b.time,
    end: b.end,
    title: b.title,
    kind: b.kind,
    meal: b.meal ?? null,
    extra: false,
    replaces: null,
    replacedBy: extras.find((e) => e.replaces === b.id)?.title ?? null,
  }));
  const added = extras.map((e) => ({
    id: e.id,
    time: e.time,
    end: e.end,
    title: e.title,
    kind: e.kind ?? "generic",
    // Una comida sin cuál comida dicha cuenta como almuerzo.
    meal: e.kind === "meal" ? (e.meal ?? "lunch") : null,
    extra: true,
    replaces: e.replaces ? (blocks.find((b) => b.id === e.replaces)?.title ?? null) : null,
    replacedBy: null,
  }));
  const sorted = [...base, ...added].sort((a, b) => (timeToMinutes(a.time) ?? 0) - (timeToMinutes(b.time) ?? 0));
  const ends = resolveEnds(sorted);
  return sorted.map((b, i) => ({
    id: b.id,
    time: b.time,
    end: ends[i] ?? b.time,
    title: b.title,
    kind: b.kind,
    meal: b.meal,
    extra: b.extra,
    replaces: b.replaces,
    replacedBy: b.replacedBy,
  }));
}

/** Lo que cuenta para el día: todo menos lo que se marcó como "hoy no". */
export function activeBlocks(plan: PlannedBlock[], skipped: ReadonlySet<string>): PlannedBlock[] {
  return plan.filter((b) => !skipped.has(b.id));
}

/** El bloque en curso: el que ya empezó y todavía no terminó (si se pisan, el último que empezó). */
export function currentBlockId(plan: PlannedBlock[], minuteOfDay: number): string | null {
  let current: string | null = null;
  for (const block of plan) {
    const start = timeToMinutes(block.time);
    const end = timeToMinutes(block.end);
    if (start !== null && end !== null && start <= minuteOfDay && minuteOfDay < end) current = block.id;
  }
  return current;
}

/** Un bloque está hecho si se marcó a mano o si se completó solo (inglés, gym). */
export function isBlockDone(block: PlannedBlock, manualDone: ReadonlySet<string>, autoDone: ReadonlySet<string>): boolean {
  return manualDone.has(block.id) || autoDone.has(block.id);
}

/** Avance de un bloque que se completa solo (inglés o gym). */
export interface BlockProgress {
  value: number;
  max: number;
  unit: string;
  /** Lo que falta además del número, si hay algo. */
  note: string | null;
  complete: boolean;
}

export type DayResult = "complete" | "partial" | "empty" | "free";

/**
 * Cómo se ve el día en Progreso. Nunca hay "fallado": un día con plan y nada tildado es "sin anotar"
 * y un día sin nada planeado es "libre".
 */
export function dayResult(summary: Pick<DaySummary, "done" | "total"> | null): DayResult {
  if (summary && summary.total === 0) return "free";
  if (!summary || summary.done === 0) return "empty";
  return summary.done >= summary.total ? "complete" : "partial";
}

/** Lee los km que se escriben a mano ("3", "2,5", "2.5"). Devuelve null si no es un número válido. */
export function parseKm(raw: string): number | null {
  const km = Number(raw.trim().replace(",", "."));
  if (!raw.trim() || !Number.isFinite(km) || km <= 0 || km > 100) return null;
  return Math.round(km * 10) / 10;
}

export function formatKm(km: number): string {
  return (Number.isInteger(km) ? String(km) : km.toFixed(1).replace(".", ",")) + " km";
}
