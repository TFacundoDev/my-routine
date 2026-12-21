"use client";

import { useEffect, useState } from "react";

/**
 * Mantiene una ventana montada un rato después de cerrarla, para que se vea la animación de salida.
 * `mounted`: si hay que dibujarla; `closing`: si está saliendo (aplicar la animación de salida).
 */
export function usePresence(open: boolean, exitMs = 180): { mounted: boolean; closing: boolean } {
  const [mounted, setMounted] = useState(open);
  // Al abrir se monta en el mismo render (ajustar estado durante el render, sin efecto).
  if (open && !mounted) setMounted(true);
  useEffect(() => {
    if (open || !mounted) return;
    const timer = setTimeout(() => setMounted(false), exitMs);
    return () => clearTimeout(timer);
  }, [open, mounted, exitMs]);
  return { mounted: mounted || open, closing: mounted && !open };
}
