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
export function weekHighlight(s: WeekStats): string {
  const parts: string[] = [];
  if (s.completeDays > 0) parts.push(`completaste tu plan ${s.completeDays} ${s.completeDays === 1 ? "día" : "días"}`);
  if (s.partialDays > 0) parts.push(`avanzaste ${s.partialDays} ${s.partialDays === 1 ? "día más" : "días más"}`);
  if (s.gymDays > 0) parts.push(`entrenaste ${s.gymDays} ${s.gymDays === 1 ? "vez" : "veces"}`);
  if (s.englishMinutes > 0) parts.push(`sumaste ${s.englishMinutes} min de inglés`);
  if (s.learnedItems > 0) parts.push(`aprendiste ${s.learnedItems} ${s.learnedItems === 1 ? "punto" : "puntos"} de programación`);
  if (parts.length === 0) return "Semana tranquila. Cada semana arranca de cero.";
  const text = parts.length === 1 ? parts[0]! : `${parts.slice(0, -1).join(", ")} y ${parts.at(-1)}`;
  return `Esta semana ${text}.`;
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

/** Qué significa el peso de esta semana comparado con la anterior, según la meta de subir de a poco. */
export function weightStatus(weights: Array<number | null>): { title: string; text: string; tone: "good" | "neutral" | "warn" } {
  const current = weights.at(-1) ?? null;
  const previous = weights.at(-2) ?? null;
  const goal = formatNumber(WEEKLY_WEIGHT_GOAL_KG);
  if (current === null) {
    return { title: "Anotá tu peso de esta semana", text: "Así ves si vas subiendo al ritmo buscado.", tone: "neutral" };
  }
  if (previous === null) {
    return { title: `Registraste ${formatNumber(current)} kg`, text: "La semana que viene vas a ver cuánto cambió.", tone: "neutral" };
  }
  const change = Math.round((current - previous) * 10) / 10;
  if (change >= 0.1 && change <= 0.5) {
    return { title: `Vas bien: ${signed(change)} esta semana`, text: "Estás en el ritmo buscado. Seguí así.", tone: "good" };
  }
  if (change > 0.5) {
    return { title: `Subiste rápido: ${signed(change)}`, text: `Más de medio kilo por semana suele ser más grasa que músculo. La meta son unos ${goal} kg.`, tone: "warn" };
  }
  if (change > -0.1) {
    return { title: "Igual que la semana pasada", text: `Para ganar músculo hace falta subir un poco, unos ${goal} kg por semana: sumá algo más de comida.`, tone: "neutral" };
  }
  return { title: `Bajaste ${signed(-change).replace("+", "")}`, text: "Si querés ganar masa, fijate que estés llegando a la proteína y haciendo todas las comidas.", tone: "warn" };
}
