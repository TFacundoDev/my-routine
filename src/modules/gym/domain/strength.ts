import { addDays } from "@/shared/lib/dates";
import type { DayPlan } from "./plan";
import type { SetLog } from "./workout";

export interface StrengthSeries {
  key: string;
  label: string;
  /** Máximo de kilos de cada semana (null si no se hizo). */
  values: Array<number | null>;
}

const change = (values: Array<number | null>): number => {
  const present = values.filter((v) => v !== null);
  return (present.at(-1) ?? 0) - (present[0] ?? 0);
};

/** Los kilos por semana de cada ejercicio de la rutina que tenga algo anotado, primero los que más subieron. */
export function strengthSeries(days: ReadonlyArray<Pick<DayPlan, "exercises">>, sets: SetLog[], weekStarts: string[]): StrengthSeries[] {
  const lifts = new Map(days.flatMap((d) => d.exercises.map((e) => [e.key, e.name] as const)));
  return [...lifts]
    .map(([key, label]) => ({
      key,
      label,
      values: weekStarts.map((start) => {
        const end = addDays(start, 6);
        const kgs = sets
          // Solo el ejercicio original: los kilos de un reemplazo no son comparables.
          .filter((s) => s.exerciseKey === key && s.performedAs === null && s.done && s.kg !== null && s.date >= start && s.date <= end)
          .map((s) => s.kg ?? 0);
        return kgs.length ? Math.max(...kgs) : null;
      }),
    }))
    .filter((s) => s.values.some((v) => v !== null))
    .sort((a, b) => change(b.values) - change(a.values));
}
