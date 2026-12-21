/**
 * Combinar dos versiones del mismo registro campo por campo, en vez de "gana el último" entero.
 *
 * Cada registro guarda en `fieldsUpdatedAt` cuándo cambió cada campo. Al juntar dos versiones,
 * de cada campo queda el más nuevo. Así, si un dispositivo agrega un bloque al día y otro (con la
 * versión vieja) marca algo como hecho, no se pisan: queda el bloque agregado y lo marcado.
 * Debe coincidir con la API (`field-merge.ts`).
 */
export type FieldStamps = Record<string, string>;

interface Mergeable {
  updatedAt: string;
  fieldsUpdatedAt?: FieldStamps | undefined;
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Cuándo cambió un campo; en registros viejos sin marcas, la fecha del registro. */
export function fieldTime(record: Mergeable, field: string): string {
  return record.fieldsUpdatedAt?.[field] ?? record.updatedAt;
}

/** Al guardar `after` sobre `before`: marca con la fecha nueva los campos que cambiaron y conserva las del resto. */
export function stampFields<T extends Mergeable>(before: T | undefined, after: T, fields: readonly string[]): T {
  const stamps: FieldStamps = {};
  for (const field of fields) {
    const changed = !before || !same((before as Record<string, unknown>)[field], (after as Record<string, unknown>)[field]);
    stamps[field] = changed ? after.updatedAt : fieldTime(before, field);
  }
  return { ...after, fieldsUpdatedAt: stamps };
}

/**
 * Junta `a` y `b`: de cada campo, el más nuevo (en empate, el de `a`). El resto de los datos
 * (id, fechas de creación, campos sin marca) sale de la versión modificada más recientemente.
 */
export function mergeFields<T extends Mergeable>(a: T, b: T, fields: readonly string[]): T {
  const newer = a.updatedAt >= b.updatedAt ? a : b;
  const merged: Record<string, unknown> = { ...(newer as object) };
  const stamps: FieldStamps = {};
  for (const field of fields) {
    const from = fieldTime(a, field) >= fieldTime(b, field) ? a : b;
    merged[field] = (from as Record<string, unknown>)[field];
    stamps[field] = fieldTime(from, field);
  }
  merged.fieldsUpdatedAt = stamps;
  merged.updatedAt = a.updatedAt >= b.updatedAt ? a.updatedAt : b.updatedAt;
  return merged as T;
}

/** Tablas que se combinan por campo, y qué campos. */
export const MERGE_FIELDS: Partial<Record<string, readonly string[]>> = {
  dayLogs: ["doneBlockIds", "skippedBlockIds", "runKm", "extraBlocks", "summary"],
};
