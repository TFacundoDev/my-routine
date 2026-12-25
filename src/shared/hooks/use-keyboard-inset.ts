"use client";

import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  const viewport = window.visualViewport;
  viewport?.addEventListener("resize", onChange);
  viewport?.addEventListener("scroll", onChange);
  return () => {
    viewport?.removeEventListener("resize", onChange);
    viewport?.removeEventListener("scroll", onChange);
  };
}

function inset(): number {
  const viewport = window.visualViewport;
  // Con zoom, la parte visible también es más chica y no es por el teclado.
  if (!viewport || viewport.scale > 1.01) return 0;
  return Math.max(0, Math.round(window.innerHeight - viewport.height - viewport.offsetTop));
}

/**
 * Cuántos píxeles tapa el teclado del celular desde abajo. El teclado se dibuja encima de la página
 * sin achicarla, así que lo que está fijo abajo queda escondido si no se lo sube.
 */
export function useKeyboardInset(): number {
  return useSyncExternalStore(subscribe, inset, () => 0);
}
