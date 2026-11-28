import type { Block, BlockKind, Milestone, ScheduleKey } from "@/modules/settings";
import { daysBetween, isWeekend, timeToMinutes, type DateKey } from "@/shared/lib/dates";
import type { DaySummary, ExtraBlock } from "./day-log";

/** Qué horario corresponde a una fecha. */
export function resolveSchedule(date: DateKey, semesterEndsOn: DateKey): ScheduleKey {
  if (isWeekend(date)) return "weekend";
  return date <= semesterEndsOn ? "semester" : "vacation";
}

export const SCHEDULE_TITLES: Record<ScheduleKey, string> = {
  semester: "Etapa: cierre de semestre",
  vacation: "Etapa: vacaciones",
  weekend: "Fin de semana",
};

export function nextMilestone(date: DateKey, milestones: Milestone[]): { label: string; days: number } | null {
  const upcoming = milestones
    .filter((m) => m.date >= date)
    .sort((a, b) => a.date.localeCompare(b.date))[0];
  return upcoming ? { label: upcoming.label, days: daysBetween(date, upcoming.date) } : null;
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

/** Nombres que cambian en el modo liviano. */
const LIGHT_TITLES: Partial<Record<BlockKind, string>> = {
  english: "Inglés (15 min)",
  gym: "Gym corto o caminar 20 min",
};

export const LIGHT_ENGLISH_MINUTES = 15;

export function buildDayPlan(blocks: Block[], options: { light: boolean; extras: ExtraBlock[] }): PlannedBlock[] {
  const base = (options.light ? blocks.filter((b) => b.minimal) : blocks).map<PlannedBlock>((b) => ({
    id: b.id,
    time: b.time,
    title: options.light ? (LIGHT_TITLES[b.kind] ?? b.title) : b.title,
    kind: b.kind,
    extra: false,
  }));
  const extras = options.extras.map<PlannedBlock>((e) => ({ ...e, kind: "generic", extra: true }));
  return [...base, ...extras].sort((a, b) => (timeToMinutes(a.time) ?? 0) - (timeToMinutes(b.time) ?? 0));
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

export type DayResult = "complete" | "light" | "free";

/** Cómo se ve el día en Progreso. Lo incompleto cuenta como libre: nunca como "fallado". */
export function dayResult(summary: Pick<DaySummary, "done" | "total" | "light"> | null): DayResult {
  if (!summary || summary.total === 0 || summary.done < summary.total) return "free";
  return summary.light ? "light" : "complete";
}

export function closingMessage(done: number, total: number, light: boolean): { title: string; text: string } {
  if (total > 0 && done >= total) {
    return light
      ? { title: "Día liviano cumplido", text: "Hiciste lo mínimo que te propusiste. Eso también es constancia." }
      : { title: "Día completo", text: "Hiciste todo lo que te propusiste. Eso es constancia." };
  }
  return {
    title: `Hoy hiciste ${done} ${done === 1 ? "cosa" : "cosas"}`,
    text: "Lo que quedó no cuenta en contra: no se acumula ni rompe nada. Mañana arrancás de cero.",
  };
}
