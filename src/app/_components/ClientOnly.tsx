"use client";

import { useSyncExternalStore, type ReactNode } from "react";

const subscribe = () => () => {};

/**
 * Los datos viven en el dispositivo (IndexedDB) y la fecha/hora dependen del reloj
 * local, así que las pantallas se renderizan solo en el cliente. Esto evita errores
 * de hidratación entre lo que vería el servidor y lo que ve el navegador.
 */
export function ClientOnly({ children, fallback = null }: { children: ReactNode; fallback?: ReactNode }) {
  const isClient = useSyncExternalStore(subscribe, () => true, () => false);
  return isClient ? children : fallback;
}
