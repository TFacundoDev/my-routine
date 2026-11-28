import type { BodyProfile } from "@/modules/settings";

/**
 * Estimaciones generales para orientarse, no un plan médico:
 * - IMC = peso / altura². No distingue músculo de grasa.
 * - Gasto en reposo con la fórmula de Mifflin-St Jeor, la más usada.
 * - Gasto del día = reposo × factor de actividad.
 * - Calorías objetivo = gasto del día ± un ajuste según el objetivo.
 * - Proteína = gramos por kilo de peso según el objetivo.
 */

export const ACTIVITY_LABELS: Record<BodyProfile["activity"], string> = {
  sedentary: "Poco: casi nada de ejercicio",
  light: "Algo: 1 a 2 días por semana",
  moderate: "Bastante: 3 a 5 días por semana",
  high: "Mucho: 6 o 7 días por semana",
};

export const GOAL_LABELS: Record<BodyProfile["goal"], string> = {
  gain: "Ganar músculo",
  maintain: "Mantenerme",
  lose: "Bajar grasa",
};

const ACTIVITY_FACTOR: Record<BodyProfile["activity"], number> = { sedentary: 1.2, light: 1.375, moderate: 1.55, high: 1.725 };
const GOAL_CALORIES: Record<BodyProfile["goal"], number> = { gain: 300, maintain: 0, lose: -400 };
const PROTEIN_PER_KG: Record<BodyProfile["goal"], number> = { gain: 2, maintain: 1.8, lose: 1.8 };

export function ageFrom(birthYear: number, today: Date = new Date()): number {
  return today.getFullYear() - birthYear;
}

export function bmi(kg: number, heightCm: number): number {
  const m = heightCm / 100;
  return Math.round((kg / (m * m)) * 10) / 10;
}

export function bmiCategory(value: number): string {
  if (value < 18.5) return "Bajo peso";
  if (value < 25) return "Normal";
  if (value < 30) return "Sobrepeso";
  return "Obesidad";
}

export interface DailyTargets {
  /** Lo que el cuerpo gasta en reposo. */
  restingCalories: number;
  /** Lo que gastás en un día contando tu actividad. */
  dayCalories: number;
  /** Lo que conviene comer según tu objetivo. */
  calories: number;
  protein: number;
}

export function dailyTargets(profile: BodyProfile, kg: number, today: Date = new Date()): DailyTargets {
  const age = ageFrom(profile.birthYear, today);
  const resting = 10 * kg + 6.25 * profile.heightCm - 5 * age + (profile.sex === "male" ? 5 : -161);
  const day = resting * ACTIVITY_FACTOR[profile.activity];
  // Nunca por debajo de lo que el cuerpo gasta en reposo.
  const calories = Math.max(resting, day + GOAL_CALORIES[profile.goal]);
  const round = (n: number, to: number) => Math.round(n / to) * to;
  return {
    restingCalories: round(resting, 10),
    dayCalories: round(day, 10),
    calories: round(calories, 50),
    protein: round(kg * PROTEIN_PER_KG[profile.goal], 5),
  };
}
