/**
 * Identificadores UUID v4 generados en el cliente.
 * Se usan en lugar de autoincrementales para poder crear registros sin conexión
 * y sincronizarlos después con una base remota sin choques (ver ADR 0003).
 */
export function newId(): string {
  return crypto.randomUUID();
}
