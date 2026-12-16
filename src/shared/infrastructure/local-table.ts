import type { Collection, Table } from "dexie";
import type { z } from "zod";
import type { BaseEntity } from "../domain/entity";
import { getDb, type StoredRecord, type TableName } from "./db";

/**
 * Acceso tipado a una tabla local. Las implementaciones locales de los
 * repositorios de cada módulo se construyen sobre esto.
 *
 * - Valida con Zod todo lo que lee (los datos guardados pueden venir de un respaldo).
 * - Oculta los registros con borrado lógico.
 */
export class LocalTable<T extends BaseEntity> {
  constructor(
    private readonly name: TableName,
    private readonly schema: z.ZodType<T>,
  ) {}

  private get table(): Table<StoredRecord, string> {
    return getDb().table_(this.name);
  }

  private parse(rows: StoredRecord[], includeDeleted = false): T[] {
    const result: T[] = [];
    for (const row of rows) {
      if (!includeDeleted && row.deletedAt !== null) continue;
      const parsed = this.schema.safeParse(row);
      if (parsed.success) result.push(parsed.data);
      else console.warn(`[${this.name}] registro inválido ignorado`, row.id, parsed.error.issues);
    }
    return result;
  }

  async all(): Promise<T[]> {
    return this.parse(await this.table.toArray());
  }

  /** Todos, incluidos los borrados lógicamente (para mostrar nombres en el historial). */
  async allIncludingDeleted(): Promise<T[]> {
    return this.parse(await this.table.toArray(), true);
  }

  async get(id: string): Promise<T | undefined> {
    const row = await this.table.get(id);
    return row ? this.parse([row])[0] : undefined;
  }

  async where(index: string, value: unknown): Promise<T[]> {
    return this.parse(await this.table.where(index).equals(value as string).toArray());
  }

  /** Incluye los borrados lógicamente (para reutilizar filas con índices únicos). */
  async whereIncludingDeleted(index: string, value: unknown): Promise<T[]> {
    return this.parse(await this.table.where(index).equals(value as string).toArray(), true);
  }

  async between(index: string, from: string, to: string): Promise<T[]> {
    return this.parse(await this.table.where(index).between(from, to, true, true).toArray());
  }

  async query(build: (table: Table<StoredRecord, string>) => Collection<StoredRecord, string>): Promise<T[]> {
    return this.parse(await build(this.table).toArray());
  }

  async put(entity: T): Promise<T> {
    await this.table.put(entity as unknown as StoredRecord);
    return entity;
  }

  async putMany(entities: T[]): Promise<void> {
    await this.table.bulkPut(entities as unknown as StoredRecord[]);
  }
}
