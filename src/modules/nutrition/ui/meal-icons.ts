import type { IconName } from "@/shared/ui";
import type { Meal } from "../domain/meals";

/** El ícono de cada comida: del amanecer a la noche. */
export const MEAL_ICONS: Record<Meal, IconName> = { breakfast: "sunrise", lunch: "sun", snack: "cup", dinner: "moon", dessert: "dessert" };
