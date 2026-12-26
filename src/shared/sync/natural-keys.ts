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
  studyLogs: studyLogKey,
};

/** Cada concepto o proyecto se anota una vez por día y por bloque. Las ideas de un proyecto van aparte: se pueden hacer varias en un día. */
function studyLogKey(r: StoredRecord): string {
  const parts = [String(r.date), String(r.target), String(r.refId)];
  if (typeof r.blockId === "string" && r.blockId) parts.push(r.blockId);
  if (typeof r.taskId === "string" && r.taskId) parts.push(`idea:${r.taskId}`);
  return parts.join("|");
}

/**
 * Los registros de una tabla ordenados por su clave natural, para buscar los que chocan sin releer la
 * tabla entera por cada registro que llega (con miles de series de gym, la primera bajada tardaba minutos).
 */
export class NaturalKeyIndex {
  private readonly rowsByKey = new Map<string, Map<string, StoredRecord>>();
  private readonly keyById = new Map<string, string>();

  constructor(
    private readonly keyOf: (r: StoredRecord) => string,
    rows: StoredRecord[],
  ) {
    for (const row of rows) this.set(row);
  }

  set(row: StoredRecord): void {
    this.delete(row.id);
    const key = this.keyOf(row);
    this.keyById.set(row.id, key);
    const rows = this.rowsByKey.get(key);
    if (rows) rows.set(row.id, row);
    else this.rowsByKey.set(key, new Map([[row.id, row]]));
  }

  delete(id: string): void {
    const key = this.keyById.get(id);
    if (key === undefined) return;
    this.keyById.delete(id);
    this.rowsByKey.get(key)?.delete(id);
  }

  /** Los otros registros con la misma clave que `record`. */
  rivalsOf(record: StoredRecord): StoredRecord[] {
    return [...(this.rowsByKey.get(this.keyOf(record))?.values() ?? [])].filter((r) => r.id !== record.id);
  }
}
