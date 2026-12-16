import { getDb } from "./db";

/**
 * Marcas de "ya se crearon los datos de fábrica" (temas de ejemplo, actividades de inglés).
 * Al entrar a una cuenta que ya tiene datos, la sincronización las marca para no duplicarlos.
 */
export const SEED_KEYS = {
  learning: "learningSeeded",
  englishActivities: "englishActivitiesSeeded",
} as const;

/** Valores sueltos de la app (no son entidades del dominio). */
export async function readMeta<T>(key: string): Promise<T | undefined> {
  const row = await getDb().meta.get(key);
  return row?.value as T | undefined;
}

export async function writeMeta(key: string, value: unknown): Promise<void> {
  await getDb().meta.put({ key, value });
}
