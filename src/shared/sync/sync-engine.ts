import { TABLES, type AppDatabase, type StoredRecord, type TableName } from "../infrastructure/db";
import { DIRTY, installDirtyTracking, isDirty, markRemote, withoutDirty } from "./dirty-tracking";
import { MERGE_FIELDS, mergeFields } from "./field-merge";
import { NATURAL_KEYS } from "./natural-keys";
import { OfflineError, UnauthorizedError, type SyncApi, type SyncChange } from "./sync-api";
import { setSyncStatus } from "./sync-status";

export const BATCH = 500;
const META = { cursor: "sync.cursor", userId: "sync.userId", ready: "sync.ready", tables: "sync.tables" } as const;
const isTable = (type: string): type is TableName => (TABLES as readonly string[]).includes(type);

export interface SyncEngineOptions {
  db: AppDatabase;
  api: SyncApi;
  userId: string;
  /** Llegaron datos del servidor: hay que refrescar las pantallas. */
  onRemoteChanges: () => void;
  /** Espera antes de subir después de un cambio local. */
  debounceMs?: number;
}

/**
 * Sincronización propia, offline-first (ADR 0003 de la API):
 * - todo se guarda primero en el dispositivo y queda marcado como pendiente;
 * - subir: se mandan los pendientes en lotes; la API decide (gana el último modificado);
 * - bajar: se piden los cambios desde la última versión recibida y se aplican,
 *   salvo que el del dispositivo sea más nuevo y siga pendiente.
 */
export class SyncEngine {
  private running: Promise<void> | null = null;
  private again = false;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private stopped = false;

  constructor(private readonly options: SyncEngineOptions) {
    installDirtyTracking(options.db, () => this.scheduleSoon());
  }

  private get db() {
    return this.options.db;
  }

  stop(): void {
    this.stopped = true;
    if (this.timer) clearTimeout(this.timer);
  }

  /** Un cambio local: se sube en un rato, juntando varios cambios seguidos. */
  scheduleSoon(): void {
    if (this.stopped) return;
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => void this.syncNow(), this.options.debounceMs ?? 1500);
  }

  /**
   * Primera vez de esta cuenta en este dispositivo:
   * - si la cuenta está vacía, se suben los datos que ya hay acá (por ejemplo, los de antes de tener cuenta);
   * - si ya tiene datos, el dispositivo se queda con los de la cuenta.
   * Si en este dispositivo había otra cuenta, sus datos se borran antes.
   * Devuelve si fue la primera vez (entonces conviene esperar a la primera sincronización).
   */
  async prepare(): Promise<boolean> {
    const { userId } = this.options;
    const previous = await this.readMeta<string>(META.userId);
    if (previous && previous !== userId) await clearLocalData(this.db);
    if (await this.readMeta<boolean>(META.ready)) {
      await this.repullIfNewTables();
      return false;
    }

    const first = await this.options.api.pull(0, 1);
    if (first.changes.length === 0) {
      await this.db.transaction("rw", TABLES.map((t) => this.db.table_(t)), async () => {
        for (const name of TABLES) await this.db.table_(name).toCollection().modify({ [DIRTY]: 1 });
      });
    } else {
      await this.db.transaction("rw", TABLES.map((t) => this.db.table_(t)), async (tx) => {
        markRemote(tx);
        for (const name of TABLES) await this.db.table_(name).clear();
      });
      await this.writeMeta(META.cursor, 0);
    }
    await this.writeMeta(META.userId, userId);
    await this.writeMeta(META.ready, true);
    await this.writeMeta(META.tables, [...TABLES]);
    return true;
  }

  /**
   * Una versión vieja de la app saltea los tipos que no conoce y avanza igual: si otro dispositivo ya
   * había subido de esos, no volverían a llegar. Cuando la app suma tablas, se baja todo de nuevo una vez
   * (lo que ya está igual no cambia, y lo pendiente de acá se respeta).
   */
  private async repullIfNewTables(): Promise<void> {
    const known = (await this.readMeta<string[]>(META.tables)) ?? [];
    if (TABLES.every((t) => known.includes(t))) return;
    await this.writeMeta(META.cursor, 0);
    await this.writeMeta(META.tables, [...TABLES]);
  }

  /** Sube y baja. Si se pide mientras ya está corriendo, se repite al terminar. */
  syncNow(): Promise<void> {
    if (this.stopped) return Promise.resolve();
    if (this.running) {
      this.again = true;
      return this.running;
    }
    this.running = this.run().finally(() => {
      this.running = null;
      if (this.again) {
        this.again = false;
        void this.syncNow();
      }
    });
    return this.running;
  }

  private async run(): Promise<void> {
    setSyncStatus({ phase: "syncing", error: null });
    try {
      await this.push();
      await this.pull();
      setSyncStatus({ phase: "idle", lastSyncedAt: new Date().toISOString(), pending: await this.countPending() });
    } catch (error) {
      const pending = await this.countPending();
      if (error instanceof OfflineError) setSyncStatus({ phase: "offline", pending });
      else setSyncStatus({ phase: "error", pending, error: error instanceof UnauthorizedError ? "Your session has expired. Sign in again." : (error as Error).message });
      if (error instanceof UnauthorizedError) throw error;
    }
  }

  async countPending(): Promise<number> {
    let count = 0;
    for (const name of TABLES) count += await this.db.table_(name).filter(isDirty).count();
    return count;
  }

  private async collectPending(): Promise<SyncChange[]> {
    const changes: SyncChange[] = [];
    for (const name of TABLES) {
      if (changes.length >= BATCH) break;
      const rows = await this.db.table_(name).filter(isDirty).limit(BATCH - changes.length).toArray();
      for (const row of rows) changes.push({ type: name, record: withoutDirty(row) });
    }
    return changes;
  }

  async push(): Promise<void> {
    for (;;) {
      const changes = await this.collectPending();
      if (changes.length === 0) return;
      const results = await this.options.api.push(changes);
      const rejected = results.filter((r) => r.status === "rejected");
      if (rejected.length > 0) console.warn("[sync] cambios rechazados por la API", rejected);
      // Lo enviado deja de estar pendiente, salvo que se haya vuelto a modificar mientras tanto.
      // "stale" y "superseded" se resuelven al bajar: llega la versión que ganó.
      // Lo rechazado queda pendiente: se reintenta (por ejemplo, cuando la API se actualice).
      const rejectedIds = new Set(rejected.map((r) => `${r.type}:${r.id}`));
      await this.db.transaction("rw", TABLES.map((t) => this.db.table_(t)), async (tx) => {
        markRemote(tx);
        for (const { type, record } of changes) {
          if (rejectedIds.has(`${type}:${record.id}`)) continue;
          const table = this.db.table_(type as TableName);
          const current = await table.get(record.id);
          if (current && current.updatedAt === record.updatedAt && isDirty(current)) await table.put(withoutDirty(current));
        }
      });
      // Si todo el lote fue rechazado, se corta: se reintenta en la próxima sincronización.
      if (changes.length < BATCH || rejected.length === changes.length) return;
    }
  }

  async pull(): Promise<void> {
    let cursor = (await this.readMeta<number>(META.cursor)) ?? 0;
    let changed = false;
    for (;;) {
      const page = await this.options.api.pull(cursor, BATCH);
      if (page.changes.length > 0) {
        await this.db.transaction("rw", TABLES.map((t) => this.db.table_(t)), async (tx) => {
          markRemote(tx);
          for (const change of page.changes) {
            if (!isTable(change.type)) continue;
            if (await this.applyRemote(change.type, change.record)) changed = true;
          }
        });
      }
      cursor = page.cursor;
      await this.writeMeta(META.cursor, cursor);
      if (!page.hasMore) break;
    }
    if (changed) this.options.onRemoteChanges();
  }

  /** Aplica un registro del servidor. Devuelve si cambió algo en el dispositivo. */
  private async applyRemote(type: TableName, record: StoredRecord): Promise<boolean> {
    const table = this.db.table_(type);
    const fields = MERGE_FIELDS[type];
    const local = await table.get(record.id);
    if (local && !isDirty(local) && local.updatedAt === record.updatedAt) return false;
    if (local && isDirty(local)) {
      // Hay cambios de acá sin subir: si la tabla se combina por campo, se juntan y quedan pendientes
      // (al subirlos, la API también combina). Si no, gana el más nuevo entero.
      if (fields && record.deletedAt === null && local.deletedAt === null) {
        await table.put({ ...mergeFields(withoutDirty(local), record, fields), [DIRTY]: 1 });
        return true;
      }
      if (local.updatedAt > record.updatedAt) return false;
    }

    let incoming = record;
    let keepDirty = false;
    const keyOf = NATURAL_KEYS[type];
    // Un registro borrado no desplaza a nadie (si no, al bajar el duplicado que perdió se borraría el que
    // ganó). Si su clave choca con otro vivo de acá, solo se quita el borrado: no pueden convivir.
    if (keyOf && record.deletedAt !== null) {
      const key = keyOf(record);
      if ((await table.toArray()).some((r) => r.id !== record.id && keyOf(r) === key)) {
        await table.delete(record.id);
        return local !== undefined;
      }
    }
    if (keyOf && record.deletedAt === null) {
      const key = keyOf(record);
      const losers = (await table.toArray()).filter((r) => r.id !== record.id && keyOf(r) === key);
      // Otro registro de acá con la misma clave (ej. el mismo día creado en este dispositivo): se borra,
      // pero si tenía cambios sin subir y la tabla se combina por campo, se pasan al que llegó.
      if (fields && record.deletedAt === null) {
        for (const loser of losers.filter((r) => isDirty(r) && r.deletedAt === null)) {
          incoming = { ...mergeFields(record, withoutDirty(loser), fields), id: record.id, createdAt: record.createdAt };
          keepDirty = true;
        }
      }
      if (losers.length > 0) await table.bulkDelete(losers.map((r) => r.id));
    }
    await table.put(keepDirty ? { ...incoming, [DIRTY]: 1 } : incoming);
    return true;
  }

  private async readMeta<T>(key: string): Promise<T | undefined> {
    return (await this.db.meta.get(key))?.value as T | undefined;
  }

  private async writeMeta(key: string, value: unknown): Promise<void> {
    await this.db.meta.put({ key, value });
  }
}

/** Borra todo lo del dispositivo (al cerrar sesión o al entrar con otra cuenta). */
export async function clearLocalData(db: AppDatabase): Promise<void> {
  await db.transaction("rw", [...TABLES.map((t) => db.table_(t)), db.meta], async (tx) => {
    markRemote(tx);
    for (const name of TABLES) await db.table_(name).clear();
    await db.meta.clear();
  });
}
