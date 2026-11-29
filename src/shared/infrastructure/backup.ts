import { z } from "zod";
import { baseEntitySchema } from "../domain/entity";
import { getDb, TABLES, type StoredRecord, type TableName } from "./db";
import { readMeta, writeMeta } from "./meta";

/**
 * Respaldo completo en un archivo JSON.
 * Cada tabla se exporta con la misma forma que tendrá en Postgres,
 * así este archivo también sirve para migrar los datos al backend (ver ADR 0002).
 */
export const BACKUP_SCHEMA_VERSION = 1;
const LAST_BACKUP_KEY = "lastBackupAt";

const recordSchema = baseEntitySchema.loose();

export const backupFileSchema = z.object({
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

export function backupFileName(now: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `mi-rutina-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.json`;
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

/** Reemplaza todos los datos locales por los del respaldo, en una sola transacción. */
export async function restoreBackup(raw: unknown): Promise<void> {
  const parsed = backupFileSchema.safeParse(raw);
  if (!parsed.success) throw new InvalidBackupError("El archivo no es un respaldo válido de Mi Rutina.");
  if (parsed.data.schemaVersion > BACKUP_SCHEMA_VERSION) {
    throw new InvalidBackupError("El respaldo es de una versión más nueva de la app.");
  }
  const db = getDb();
  const tables = TABLES.map((name) => db.table_(name));
  await db.transaction("rw", tables, async () => {
    for (const name of TABLES) {
      const table = db.table_(name);
      await table.clear();
      const rows = parsed.data.tables[name];
      if (rows?.length) await table.bulkPut(rows as StoredRecord[]);
    }
  });
}

export async function restoreBackupFromFile(file: File): Promise<void> {
  let json: unknown;
  try {
    json = JSON.parse(await file.text());
  } catch {
    throw new InvalidBackupError("No se pudo leer el archivo.");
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
