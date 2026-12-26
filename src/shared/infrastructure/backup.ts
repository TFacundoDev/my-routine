import { z } from "zod";
import { t } from "@/shared/i18n";
import { baseEntitySchema } from "../domain/entity";
import { NATURAL_KEYS } from "../sync/natural-keys";
import { getDb, TABLES, type StoredRecord, type TableName } from "./db";
import { readMeta, writeMeta } from "./meta";

/**
 * Respaldo completo en un archivo JSON.
 * Cada tabla se exporta con la misma forma que tendrá en Postgres,
 * así este archivo también sirve para migrar los datos al backend (ver ADR 0002).
 */
const BACKUP_SCHEMA_VERSION = 1;
const LAST_BACKUP_KEY = "lastBackupAt";

const recordSchema = baseEntitySchema.loose();

const backupFileSchema = z.object({
  app: z.literal("my-routine"),
  schemaVersion: z.number().int().positive(),
  exportedAt: z.iso.datetime(),
  tables: z.partialRecord(z.enum(TABLES), z.array(recordSchema)),
});

export type BackupFile = z.infer<typeof backupFileSchema>;

export async function createBackup(now: Date = new Date()): Promise<BackupFile> {
  const db = getDb();
  const tables: Partial<Record<TableName, StoredRecord[]>> = {};
  for (const name of TABLES) {
    // La marca "pendiente de subir" de la sincronización es solo de este dispositivo.
    tables[name] = (await db.table_(name).toArray()).map(({ _dirty: _ignored, ...row }) => row as StoredRecord);
  }
  return { app: "my-routine", schemaVersion: BACKUP_SCHEMA_VERSION, exportedAt: now.toISOString(), tables };
}

function backupFileName(now: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `my-routine-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.json`;
}

/** Descarga el respaldo como archivo. Solo en el navegador. */
export async function downloadBackup(now: Date = new Date()): Promise<string> {
  const backup = await createBackup(now);
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const name = backupFileName(now);
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
  await writeMeta(LAST_BACKUP_KEY, now.toISOString());
  return name;
}

export class InvalidBackupError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidBackupError";
  }
}

/** Los datos de un registro, sin las fechas de modificación ni la marca de sincronización. */
function contentOf(row: StoredRecord): string {
  const { updatedAt: _at, fieldsUpdatedAt: _stamps, _dirty, ...content } = row;
  return JSON.stringify(Object.entries(content).sort(([a], [b]) => a.localeCompare(b)));
}

/**
 * Reemplaza todos los datos por los del respaldo, en una sola transacción.
 *
 * Con cuenta, el reemplazo tiene que llegar también a los otros dispositivos, donde gana lo más nuevo:
 * - lo que cambia respecto de lo que hay se guarda con la fecha de ahora (con la del respaldo, el servidor
 *   lo descartaría por viejo y cada dispositivo quedaría con datos distintos);
 * - lo que no está en el respaldo queda como borrado, en vez de desaparecer solo de acá.
 */
export async function restoreBackup(raw: unknown, now: Date = new Date()): Promise<void> {
  const parsed = backupFileSchema.safeParse(raw);
  if (!parsed.success) throw new InvalidBackupError(t("This file isn't a valid My Routine backup."));
  if (parsed.data.schemaVersion > BACKUP_SCHEMA_VERSION) {
    throw new InvalidBackupError(t("This backup is from a newer version of the app."));
  }
  const db = getDb();
  const at = now.toISOString();
  await db.transaction("rw", TABLES.map((name) => db.table_(name)), async () => {
    for (const name of TABLES) {
      const table = db.table_(name);
      const keyOf = NATURAL_KEYS[name] ?? ((r: StoredRecord) => r.id);
      const current = await table.toArray();
      const currentById = new Map(current.map((r) => [r.id, r]));
      const currentKeys = new Set(current.map(keyOf));

      const restored = ((parsed.data.tables[name] ?? []) as StoredRecord[]).map((row): StoredRecord => {
        const existing = currentById.get(row.id);
        if (existing && contentOf(existing) === contentOf(row)) return existing;
        if (!existing && !currentKeys.has(keyOf(row))) return row;
        // Sin las fechas por campo, todos los campos cuentan como modificados ahora.
        const { fieldsUpdatedAt: _stamps, ...rest } = row;
        return { ...rest, updatedAt: at } as StoredRecord;
      });
      const ids = new Set(restored.map((r) => r.id));
      const keys = new Set(restored.map(keyOf));
      const removed = current
        .filter((r) => !ids.has(r.id) && !keys.has(keyOf(r)))
        .map((r) => (r.deletedAt === null ? { ...r, deletedAt: at, updatedAt: at } : r));

      await table.clear();
      await table.bulkPut([...restored, ...removed]);
    }
  });
}

export async function restoreBackupFromFile(file: File): Promise<void> {
  let json: unknown;
  try {
    json = JSON.parse(await file.text());
  } catch {
    throw new InvalidBackupError(t("The file couldn't be read."));
  }
  await restoreBackup(json);
}

export async function getLastBackupAt(): Promise<string | null> {
  return (await readMeta<string>(LAST_BACKUP_KEY)) ?? null;
}

/** Días desde el último respaldo; null si nunca se hizo. */
export function daysSince(iso: string | null, now: Date = new Date()): number | null {
  if (!iso) return null;
  return Math.floor((now.getTime() - new Date(iso).getTime()) / (24 * 60 * 60 * 1000));
}
