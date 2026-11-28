/**
 * Pide al navegador que no borre los datos de la app cuando falte espacio.
 * Sin esto, IndexedDB es "almacenamiento de mejor esfuerzo" y puede vaciarse.
 */
export async function requestPersistentStorage(): Promise<boolean> {
  if (typeof navigator === "undefined" || !navigator.storage?.persist) return false;
  if (await navigator.storage.persisted()) return true;
  return navigator.storage.persist();
}
