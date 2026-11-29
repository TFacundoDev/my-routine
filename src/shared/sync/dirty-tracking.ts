import type { Transaction } from "dexie";
import { TABLES, type AppDatabase, type StoredRecord } from "../infrastructure/db";

/**
 * Marca de "pendiente de subir" en cada registro local.
 *
 * Se pone sola en cada escritura (crear o modificar), venga de donde venga: repositorios,
 * "Deshacer" o restaurar un respaldo. Las escrituras que llegan del servidor se hacen en una
 * transacción marcada como remota y no la ponen.
 */
export const DIRTY = "_dirty";

const REMOTE = Symbol("remote");

type Marked = Transaction & { [REMOTE]?: boolean };

export function markRemote(tx: Transaction): void {
  (tx as Marked)[REMOTE] = true;
}

const isRemote = (tx: Transaction) => (tx as Marked)[REMOTE] === true;

export function isDirty(row: StoredRecord): boolean {
  return (row as Record<string, unknown>)[DIRTY] === 1;
}

/** El registro tal como se manda a la API: sin la marca local. */
export function withoutDirty(row: StoredRecord): StoredRecord {
  const { [DIRTY]: _dirty, ...rest } = row as Record<string, unknown>;
  return rest as StoredRecord;
}

const installed = new WeakSet<AppDatabase>();

/** Engancha la marca en todas las tablas que se sincronizan. `onLocalChange` avisa que hay algo nuevo para subir. */
export function installDirtyTracking(db: AppDatabase, onLocalChange: () => void): void {
  if (installed.has(db)) return;
  installed.add(db);
  for (const name of TABLES) {
    const table = db.table_(name);
    table.hook("creating", function (_key, obj, tx) {
      if (isRemote(tx)) return;
      (obj as Record<string, unknown>)[DIRTY] = 1;
      onLocalChange();
    });
    table.hook("updating", function (_mods, _key, _obj, tx) {
      if (isRemote(tx)) return undefined;
      onLocalChange();
      return { [DIRTY]: 1 };
    });
  }
}
