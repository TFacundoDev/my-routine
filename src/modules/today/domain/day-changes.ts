import type { DayLog, ExtraBlock } from "./day-log";

/** Los cambios que se le pueden hacer a un día. Cada uno recibe el registro y devuelve el nuevo, sin tocar el original. */

const without = (ids: string[], id: string) => ids.filter((x) => x !== id);
const withId = (ids: string[], id: string) => (ids.includes(id) ? ids : [...ids, id]);

export function setBlockDone(log: DayLog, blockId: string, done: boolean): DayLog {
  return { ...log, doneBlockIds: done ? withId(log.doneBlockIds, blockId) : without(log.doneBlockIds, blockId) };
}

/** Correr se marca anotando los km; al desmarcarlo (km null), se olvidan. */
export function setRun(log: DayLog, blockId: string, km: number | null): DayLog {
  return { ...setBlockDone(log, blockId, km !== null), runKm: km };
}

/** "Hoy no lo hago": deja de contar y, si estaba marcado, se desmarca. */
export function setBlockSkipped(log: DayLog, blockId: string, skipped: boolean): DayLog {
  if (!skipped) return { ...log, skippedBlockIds: without(log.skippedBlockIds, blockId) };
  return { ...setBlockDone(log, blockId, false), skippedBlockIds: withId(log.skippedBlockIds, blockId) };
}

/** Agrega algo solo a este día. Si reemplaza a un bloque del horario, ese deja de contar. */
export function addExtraBlock(log: DayLog, extra: ExtraBlock): DayLog {
  const next = { ...log, extraBlocks: [...log.extraBlocks, extra] };
  return extra.replaces ? setBlockSkipped(next, extra.replaces, true) : next;
}

/** Quita algo agregado al día. Si reemplazaba a un bloque del horario, ese vuelve a su lugar. */
export function removeExtraBlock(log: DayLog, blockId: string): DayLog {
  const replaced = log.extraBlocks.find((e) => e.id === blockId)?.replaces;
  const next = setBlockDone({ ...log, extraBlocks: log.extraBlocks.filter((e) => e.id !== blockId) }, blockId, false);
  return replaced ? setBlockSkipped(next, replaced, false) : next;
}

/** Los valores que tenía antes cada campo que un cambio modificó: con eso se deshace sin pisar otros cambios. */
export function changedFields(before: DayLog, after: DayLog): Partial<DayLog> {
  const keys = Object.keys(after) as Array<keyof DayLog>;
  return Object.fromEntries(keys.filter((key) => before[key] !== after[key]).map((key) => [key, before[key]]));
}
