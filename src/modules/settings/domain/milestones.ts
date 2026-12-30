import { daysBetween, isSoon, timeToMinutes, type DateKey } from "@/shared/lib/dates";
import { plain } from "@/shared/lib/text";
import type { Milestone, MilestoneKind } from "./settings";

/** De la que más importa a la que menos. */
export const MILESTONE_KINDS: readonly MilestoneKind[] = ["exam", "project", "birthday", "other"];

/** Las que hay que preparar: van primero, aunque haya otra más cerca. */
export const isImportant = (kind: MilestoneKind) => kind === "exam" || kind === "project";

const HINTS: ReadonlyArray<[MilestoneKind, RegExp]> = [
  ["birthday", /\b(cumple|cumpleanos|birthday)\b/],
  ["exam", /\b(parcial|parciales|final|finales|examen|recuperatorio|exam|midterm|quiz)\b/],
  ["project", /\b(proyecto|entrega|tp|trabajo practico|project|deadline|due|delivery)\b/],
];

/** La categoría que sugiere el nombre: "Final de Métodos" es un examen. */
export function guessMilestoneKind(label: string): MilestoneKind {
  const text = plain(label);
  return HINTS.find(([, words]) => words.test(text))?.[0] ?? "other";
}

/** La categoría elegida o, en las fechas anotadas antes de que existieran, la que sugiere su nombre. */
export const milestoneKind = (milestone: Milestone): MilestoneKind => milestone.kind ?? guessMilestoneKind(milestone.label);

export interface UpcomingMilestone {
  milestone: Milestone;
  /** Su lugar en la lista guardada. */
  index: number;
  kind: MilestoneKind;
  /** Cuándo es: la misma fecha o, en un cumpleaños, la próxima vez. */
  date: DateKey;
  days: number;
}

/** Un cumpleaños se repite todos los años; el 29 de febrero, en los años que no lo tienen, cae el 28. */
function nextBirthday(date: DateKey, today: DateKey): DateKey {
  const [, month = "", day = ""] = date.split("-");
  const inYear = (year: number): DateKey => {
    const leap = new Date(Date.UTC(year, 1, 29)).getUTCMonth() === 1;
    return `${year}-${month}-${month === "02" && day === "29" && !leap ? "28" : day}`;
  };
  const year = Number(today.slice(0, 4));
  return inYear(year) >= today ? inYear(year) : inYear(year + 1);
}

function resolve(milestones: Milestone[], today: DateKey): UpcomingMilestone[] {
  return milestones.map((milestone, index) => {
    const kind = milestoneKind(milestone);
    const date = kind === "birthday" ? nextBirthday(milestone.date, today) : milestone.date;
    return { milestone, index, kind, date, days: daysBetween(today, date) };
  });
}

const minutes = ({ milestone }: UpcomingMilestone) => timeToMinutes(milestone.time ?? "") ?? 24 * 60;
const byDate = (a: UpcomingMilestone, b: UpcomingMilestone) => a.date.localeCompare(b.date) || minutes(a) - minutes(b);

/** Desde hoy en adelante, de la más cercana a la más lejana. */
export function upcomingMilestones(milestones: Milestone[], today: DateKey): UpcomingMilestone[] {
  return resolve(milestones, today)
    .filter((m) => m.days >= 0)
    .sort(byDate);
}

/** Las que ya pasaron, la última primero. */
export function pastMilestones(milestones: Milestone[], today: DateKey): UpcomingMilestone[] {
  return resolve(milestones, today)
    .filter((m) => m.days < 0)
    .sort((a, b) => byDate(b, a));
}

/** Lo que se ve en Hoy sin abrir nada: la importante más cercana y, si hay otra en estos días que llega antes, también. */
export function featuredMilestones(upcoming: UpcomingMilestone[]): UpcomingMilestone[] {
  const main = upcoming.find((m) => isImportant(m.kind)) ?? upcoming[0];
  if (!main) return [];
  const sooner = upcoming.find((m) => m !== main && !isImportant(m.kind) && isSoon(m.days) && byDate(m, main) < 0);
  return sooner ? [main, sooner] : [main];
}
