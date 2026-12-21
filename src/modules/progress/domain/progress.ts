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

/**
 * Una sola línea que destaca algo real de la semana. Nunca reprocha:
 * si no hubo mucho, lo dice con naturalidad.
 */
export function weekHighlight(s: WeekStats, current = true): string {
  const parts: string[] = [];
  if (s.completeDays > 0) parts.push(`completaste tu plan ${s.completeDays} ${s.completeDays === 1 ? "día" : "días"}`);
  if (s.partialDays > 0) parts.push(`avanzaste ${s.partialDays} ${s.partialDays === 1 ? "día más" : "días más"}`);
  if (s.gymDays > 0) parts.push(`entrenaste ${s.gymDays} ${s.gymDays === 1 ? "vez" : "veces"}`);
  if (s.englishMinutes > 0) parts.push(`sumaste ${s.englishMinutes} min de inglés`);
  if (s.learnedItems > 0) parts.push(`aprendiste ${s.learnedItems} ${s.learnedItems === 1 ? "concepto" : "conceptos"}`);
  if (parts.length === 0) return current ? "Semana tranquila por ahora. Cada semana arranca de cero." : "Fue una semana tranquila.";
  const text = parts.length === 1 ? parts[0]! : `${parts.slice(0, -1).join(", ")} y ${parts.at(-1)}`;
  return `${current ? "Esta semana" : "Esa semana"} ${text}.`;
}

export function formatNumber(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1).replace(".", ",");
}

/** Meta de peso corporal para ganar músculo de a poco. */
export const WEEKLY_WEIGHT_GOAL_KG = 0.2;

const signed = (kg: number) => `${kg > 0 ? "+" : kg < 0 ? "−" : ""}${formatNumber(Math.abs(Math.round(kg * 10) / 10))} kg`;

/** Cómo cambió un ejercicio clave en las semanas mostradas, dicho en una frase. */
export function describeStrength(values: Array<number | null>): { text: string; tone: "up" | "flat" | "down" | "none" } {
  const present = values.filter((v): v is number => v !== null);
  const first = present[0];
  const last = present.at(-1);
  if (first === undefined || last === undefined) return { text: "Todavía sin registros", tone: "none" };
  if (present.length === 1) return { text: "Primera semana registrada", tone: "none" };
  const change = last - first;
  if (change > 0) return { text: `${signed(change)} en ${values.length} semanas`, tone: "up" };
  if (change < 0) return { text: `${signed(change)} en ${values.length} semanas`, tone: "down" };
  return { text: "Igual que hace unas semanas", tone: "flat" };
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
    return { title: "Anotá tu peso de esta semana", text: "Así ves cómo cambia de una semana a otra.", tone: "neutral" };
  }
  if (previous === null) {
    return { title: `Registraste ${formatNumber(current)} kg`, text: "La semana que viene vas a ver cuánto cambió.", tone: "neutral" };
  }
  const change = Math.round((current - previous) * 10) / 10;
  const same = change > -0.1 && change < 0.1;
  if (goal === "maintain") {
    if (Math.abs(change) <= 0.3) return { title: same ? "Igual que la semana pasada" : `${signed(change)} esta semana`, text: "Te estás manteniendo. Seguí así.", tone: "good" };
    return { title: `${change > 0 ? "Subiste" : "Bajaste"} ${signed(Math.abs(change)).replace("+", "")}`, text: "Para mantenerte, fijate que lo que comés se parezca a lo que gastás.", tone: "warn" };
  }
  if (goal === "lose") {
    if (change <= -0.1 && change >= -0.8) return { title: `Vas bien: ${signed(change)} esta semana`, text: "Estás bajando de a poco, que es lo que más se sostiene.", tone: "good" };
    if (change < -0.8) return { title: `Bajaste rápido: ${signed(change)}`, text: "Más de 800 g por semana puede llevarse músculo. Fijate de llegar a la proteína.", tone: "warn" };
    if (same) return { title: "Igual que la semana pasada", text: "Para bajar grasa hace falta comer un poco menos de lo que gastás.", tone: "neutral" };
    return { title: `Subiste ${signed(change).replace("+", "")}`, text: "Una semana arriba puede ser agua o comida del día. Mirá cómo sigue.", tone: "neutral" };
  }
  if (change >= 0.1 && change <= 0.5) return { title: `Vas bien: ${signed(change)} esta semana`, text: "Estás en el ritmo buscado. Seguí así.", tone: "good" };
  if (change > 0.5) return { title: `Subiste rápido: ${signed(change)}`, text: `Más de medio kilo por semana suele ser más grasa que músculo. La meta son unos ${target} kg.`, tone: "warn" };
  if (same) return { title: "Igual que la semana pasada", text: `Para ganar músculo hace falta subir un poco, unos ${target} kg por semana: sumá algo más de comida.`, tone: "neutral" };
  return { title: `Bajaste ${signed(-change).replace("+", "")}`, text: "Si querés ganar masa, fijate que estés llegando a la proteína y haciendo todas las comidas.", tone: "warn" };
}

const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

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
