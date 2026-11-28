import type { Block, BlockKind, Milestone, ScheduleKey, Settings } from "@/modules/settings";
import { daysBetween, isWeekend, timeToMinutes, weekdayIndex, weekdayLong, type DateKey } from "@/shared/lib/dates";
import type { DaySummary, ExtraBlock } from "./day-log";

export interface DaySchedule {
  key: ScheduleKey | "classes";
  title: string;
  blocks: Block[];
}

/**
 * Qué horario corresponde a una fecha:
 * - dentro de la cursada, el de ese día (el sábado solo si tiene bloques; si no, finde);
 * - fines de semana, finde;
 * - días de semana, fin de año hasta su último día y después vacaciones.
 */
export function scheduleForDate(date: DateKey, settings: Pick<Settings, "schedules" | "classWeek" | "calendar">): DaySchedule {
  const weekday = weekdayIndex(date);
  const season = settings.calendar.classSeason;
  if (season && date >= season.startsOn && date <= season.endsOn && weekday <= 5) {
    const blocks = settings.classWeek[weekday] ?? [];
    if (weekday < 5 || blocks.length > 0) return { key: "classes", title: `Cursada · ${weekdayLong(date).toLowerCase()}`, blocks };
  }
  const key: ScheduleKey = isWeekend(date) ? "weekend" : date <= settings.calendar.semesterEndsOn ? "semester" : "vacation";
  return { key, title: SCHEDULE_TITLES[key], blocks: settings.schedules[key] };
}

const SCHEDULE_TITLES: Record<ScheduleKey, string> = {
  semester: "Etapa: fin de año",
  vacation: "Etapa: vacaciones",
  weekend: "Fin de semana",
};

/** Fechas importantes desde hoy en adelante, de la más cercana a la más lejana. */
export function upcomingMilestones(date: DateKey, milestones: Milestone[]): Array<{ date: DateKey; label: string; days: number }> {
  return milestones
    .filter((m) => m.date >= date)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((m) => ({ date: m.date, label: m.label, days: daysBetween(date, m.date) }));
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
  title: string;
  kind: BlockKind;
  extra: boolean;
}

/** Todos los bloques del horario más los agregados para hoy, ordenados por hora. */
export function buildDayPlan(blocks: Block[], extras: ExtraBlock[]): PlannedBlock[] {
  const base = blocks.map<PlannedBlock>((b) => ({ id: b.id, time: b.time, title: b.title, kind: b.kind, extra: false }));
  const added = extras.map<PlannedBlock>((e) => ({ ...e, kind: "generic", extra: true }));
  return [...base, ...added].sort((a, b) => (timeToMinutes(a.time) ?? 0) - (timeToMinutes(b.time) ?? 0));
}

/** Lo que cuenta para el día: todo menos lo que se marcó como "hoy no". */
export function activeBlocks(plan: PlannedBlock[], skipped: ReadonlySet<string>): PlannedBlock[] {
  return plan.filter((b) => !skipped.has(b.id));
}

/** El bloque en curso: el último que ya empezó. */
export function currentBlockId(plan: PlannedBlock[], minuteOfDay: number): string | null {
  let current: string | null = null;
  for (const block of plan) {
    const start = timeToMinutes(block.time);
    if (start !== null && start <= minuteOfDay) current = block.id;
  }
  return current;
}

/** Un bloque está hecho si se marcó a mano o si se completó solo (inglés, gym). */
export function isBlockDone(block: PlannedBlock, manualDone: ReadonlySet<string>, autoDone: ReadonlySet<string>): boolean {
  return manualDone.has(block.id) || autoDone.has(block.id);
}

export type DayResult = "complete" | "partial" | "free";

/** Cómo se ve el día en Progreso. Nunca hay "fallado": lo que no se hizo es libre. */
export function dayResult(summary: Pick<DaySummary, "done" | "total"> | null): DayResult {
  if (!summary || summary.total === 0 || summary.done === 0) return "free";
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
