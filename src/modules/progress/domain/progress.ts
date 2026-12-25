import { addDays, weekdayIndex, type DateKey } from "@/shared/lib/dates";
import { z } from "zod";
import { baseEntitySchema } from "@/shared/domain/entity";

export const bodyWeightSchema = baseEntitySchema.extend({
  /** Lunes de la semana a la que corresponde el pesaje. */
  weekStart: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  kg: z.number().min(30).max(250),
});
export type BodyWeight = z.infer<typeof bodyWeightSchema>;

export interface WeekStats {
  completeDays: number;
  partialDays: number;
  gymDays: number;
  englishMinutes: number;
  newWords: number;
  learnedItems: number;
  proteinAverage: number | null;
  runKm: number;
}

export function formatNumber(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

/** Meta de peso corporal para ganar músculo de a poco. */
export const WEEKLY_WEIGHT_GOAL_KG = 0.2;

const signed = (kg: number) => `${kg > 0 ? "+" : kg < 0 ? "−" : ""}${formatNumber(Math.abs(Math.round(kg * 10) / 10))} kg`;

/** Cómo cambió un ejercicio clave en las semanas mostradas, dicho en una frase. */
export function describeStrength(values: Array<number | null>): { text: string; tone: "up" | "flat" | "down" | "none" } {
  const present = values.filter((v): v is number => v !== null);
  const first = present[0];
  const last = present.at(-1);
  if (first === undefined || last === undefined) return { text: "Nothing logged yet", tone: "none" };
  if (present.length === 1) return { text: "First week logged", tone: "none" };
  const change = last - first;
  if (change > 0) return { text: `${signed(change)} in ${values.length} weeks`, tone: "up" };
  if (change < 0) return { text: `${signed(change)} in ${values.length} weeks`, tone: "down" };
  return { text: "Same as a few weeks ago", tone: "flat" };
}

export type WeightGoal = "gain" | "maintain" | "lose";

/**
 * Qué significa el peso de esta semana comparado con la anterior, según tu objetivo:
 * ganar músculo (subir de a poco), mantenerte o bajar grasa (bajar de a poco).
 */
export function weightStatus(weights: Array<number | null>, goal: WeightGoal = "gain"): { title: string; text: string; tone: "good" | "neutral" | "warn" } {
  const current = weights.at(-1) ?? null;
  const previous = weights.at(-2) ?? null;
  const target = formatNumber(WEEKLY_WEIGHT_GOAL_KG);
  if (current === null) {
    return { title: "Log your weight this week", text: "So you can see how it changes from week to week.", tone: "neutral" };
  }
  if (previous === null) {
    return { title: `You logged ${formatNumber(current)} kg`, text: "Next week you'll see how much it changed.", tone: "neutral" };
  }
  const change = Math.round((current - previous) * 10) / 10;
  const same = change > -0.1 && change < 0.1;
  if (goal === "maintain") {
    if (Math.abs(change) <= 0.3) return { title: same ? "Same as last week" : `${signed(change)} this week`, text: "You're maintaining. Keep it up.", tone: "good" };
    return { title: `${change > 0 ? "Up" : "Down"} ${signed(Math.abs(change)).replace("+", "")}`, text: "To maintain, try to eat about as much as you burn.", tone: "warn" };
  }
  if (goal === "lose") {
    if (change <= -0.1 && change >= -0.8) return { title: `On track: ${signed(change)} this week`, text: "You're losing slowly, and that's what lasts.", tone: "good" };
    if (change < -0.8) return { title: `Dropping fast: ${signed(change)}`, text: "More than 800 g a week can cost you muscle. Make sure you reach your protein goal.", tone: "warn" };
    if (same) return { title: "Same as last week", text: "To lose fat, you need to eat a little less than you burn.", tone: "neutral" };
    return { title: `Up ${signed(change).replace("+", "")}`, text: "One week up can be water or food. See how it goes.", tone: "neutral" };
  }
  if (change >= 0.1 && change <= 0.5) return { title: `On track: ${signed(change)} this week`, text: "You're at the right pace. Keep it up.", tone: "good" };
  if (change > 0.5) return { title: `Going up fast: ${signed(change)}`, text: `More than half a kilo a week is usually more fat than muscle. Aim for about ${target} kg.`, tone: "warn" };
  if (same) return { title: "Same as last week", text: `To build muscle you need to gain a little, about ${target} kg a week: eat a bit more.`, tone: "neutral" };
  return { title: `Down ${signed(-change).replace("+", "")}`, text: "If you want to gain, make sure you reach your protein goal and eat every meal.", tone: "warn" };
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** Primer día del mes de una fecha ("2026-12-21" → "2026-12-01"). */
export function startOfMonth(date: DateKey): DateKey {
  return `${date.slice(0, 7)}-01`;
}

/** Mismo día 1 del mes anterior o siguiente. */
export function shiftMonth(monthStart: DateKey, delta: number): DateKey {
  const [y, m] = monthStart.split("-").map(Number) as [number, number];
  const index = y * 12 + (m - 1) + delta;
  return `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, "0")}-01`;
}

/** "diciembre 2026" */
export function monthLabel(monthStart: DateKey): string {
  const [y, m] = monthStart.split("-").map(Number) as [number, number];
  return `${MONTHS[m - 1]} ${y}`;
}

/** Último día del mes. */
export function endOfMonth(monthStart: DateKey): DateKey {
  return addDays(shiftMonth(monthStart, 1), -1);
}

/**
 * Las semanas del mes para dibujar el calendario (de lunes a domingo).
 * Los huecos antes del día 1 y después del último quedan en null.
 */
export function monthGrid(monthStart: DateKey): Array<Array<DateKey | null>> {
  const last = endOfMonth(monthStart);
  const cells: Array<DateKey | null> = Array.from({ length: weekdayIndex(monthStart) }, () => null);
  for (let d = monthStart; d <= last; d = addDays(d, 1)) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
}
