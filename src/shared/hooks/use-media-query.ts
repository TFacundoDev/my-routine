"use client";

import { useSyncExternalStore } from "react";

/** true si la pantalla cumple la media query. Se actualiza al cambiar el tamaño. */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** Pantalla grande (compu): mismo corte que `lg` de Tailwind. Ahí se usa lista y detalle. */
export function useIsDesktop(): boolean {
  return useMediaQuery("(min-width: 1024px)");
}
