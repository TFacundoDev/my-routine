import { getDb } from "./db";

/** Valores sueltos de la app (no son entidades del dominio). */
export async function readMeta<T>(key: string): Promise<T | undefined> {
  const row = await getDb().meta.get(key);
  return row?.value as T | undefined;
}

export async function writeMeta(key: string, value: unknown): Promise<void> {
  await getDb().meta.put({ key, value });
}
