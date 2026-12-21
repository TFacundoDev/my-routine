import type { StoredRecord, TableName } from "../infrastructure/db";

/**
 * Registros que son únicos por un dato además del id (ej. un solo registro por día).
 * Si dos dispositivos crean el suyo, el servidor se queda con uno; al recibirlo, el otro se borra acá.
 * Debe coincidir con las claves naturales de la API.
 */
export const NATURAL_KEYS: Partial<Record<TableName, (r: StoredRecord) => string>> = {
  settings: () => "settings",
  routines: () => "routine",
  dayLogs: (r) => String(r.date),
  setLogs: (r) => `${String(r.date)}|${String(r.exerciseKey)}|${String(r.setIndex)}`,
  exerciseSwaps: (r) => String(r.exerciseKey),
  bodyWeights: (r) => String(r.weekStart),
  mealChoices: (r) => `${String(r.date)}|${String(r.meal)}`,
  englishActivities: (r) => String(r.key),
  studyLogs: (r) => `${String(r.date)}|${String(r.target)}|${String(r.refId)}${typeof r.blockId === "string" && r.blockId ? `|${r.blockId}` : ""}`,
};
