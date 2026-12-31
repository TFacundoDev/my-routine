import { t } from "@/shared/i18n";

/** Alimentos que se pueden ocultar desde Ajustes ("no como esto"). */
export const FOODS = [
  { key: "eggs", label: t("Eggs") },
  { key: "milk", label: t("Milk") },
  { key: "yogurt", label: t("Yogurt") },
  { key: "cheese", label: t("Cheese") },
  { key: "ham", label: t("Ham") },
  { key: "oats", label: t("Oats") },
  { key: "peanut", label: t("Peanuts") },
  { key: "tuna", label: t("Tuna") },
  { key: "fish", label: t("Fish") },
  { key: "chicken", label: t("Chicken") },
  { key: "beef", label: t("Beef") },
  { key: "legumes", label: t("Beans & lentils") },
] as const;
export type FoodKey = (typeof FOODS)[number]["key"];
