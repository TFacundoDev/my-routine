import { z } from "zod";
import { newId } from "../lib/id";

/**
 * Campos comunes a todas las entidades persistidas.
 * Tienen la misma forma que tendrán las tablas en Postgres:
 * - id: UUID generado en el cliente.
 * - createdAt / updatedAt: ISO 8601, sirven para sincronizar y para reportes.
 * - deletedAt: borrado lógico, para que una sincronización futura sepa qué se eliminó.
 */
export const baseEntitySchema = z.object({
  id: z.uuid(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  deletedAt: z.iso.datetime().nullable(),
});

export type BaseEntity = z.infer<typeof baseEntitySchema>;

type WithoutBase<T> = Omit<T, keyof BaseEntity>;

export function createEntity<T extends BaseEntity>(data: WithoutBase<T>, now: Date = new Date()): T {
  const iso = now.toISOString();
  return { ...data, id: newId(), createdAt: iso, updatedAt: iso, deletedAt: null } as T;
}

export function touch<T extends BaseEntity>(entity: T, changes: Partial<WithoutBase<T>>, now: Date = new Date()): T {
  return { ...entity, ...changes, updatedAt: now.toISOString() };
}

export function softDelete<T extends BaseEntity>(entity: T, now: Date = new Date()): T {
  const iso = now.toISOString();
  return { ...entity, deletedAt: iso, updatedAt: iso };
}

export function isAlive(entity: BaseEntity): boolean {
  return entity.deletedAt === null;
}
