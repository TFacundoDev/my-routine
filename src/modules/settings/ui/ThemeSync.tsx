"use client";

import { useEffect } from "react";
import { useSettings } from "../application/use-settings";
import { THEME_STORAGE_KEY } from "../domain/settings";

/**
 * Aplica el tema elegido en <html data-theme>. También lo guarda en localStorage
 * para que el script inicial del layout lo aplique antes de pintar (sin parpadeo).
 */
export function ThemeSync() {
  const { data } = useSettings();
  const theme = data?.theme;

  useEffect(() => {
    if (!theme) return;
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // modo privado o almacenamiento bloqueado: el tema igual se aplica en esta sesión
    }
  }, [theme]);

  return null;
}
