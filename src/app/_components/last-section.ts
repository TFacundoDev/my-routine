"use client";

import { useEffect, useSyncExternalStore } from "react";
import { NAV_ITEMS } from "./nav-items";

/** Aprender tiene dos pantallas (Temas y Proyectos): el menú vuelve a la última que se abrió en este dispositivo. */
const KEY = "my-routine:learning-section";
const DEFAULT = "/aprendizaje/temas";
const SECTIONS = [DEFAULT, "/aprendizaje/proyectos"];

let current: string | null = null;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

function lastSection(): string {
  if (current) return current;
  try {
    // Lo guardado se compara con las que existen: nunca lleva a una dirección cualquiera.
    current = SECTIONS.find((section) => section === localStorage.getItem(KEY)) ?? DEFAULT;
  } catch {
    current = DEFAULT;
  }
  return current;
}

export function useRememberSection(pathname: string): void {
  useEffect(() => {
    const section = SECTIONS.find((s) => pathname.startsWith(s));
    if (!section || section === lastSection()) return;
    current = section;
    listeners.forEach((listener) => listener());
    try {
      localStorage.setItem(KEY, section);
    } catch {
      // almacenamiento bloqueado: se recuerda hasta cerrar la app
    }
  }, [pathname]);
}

/** Las secciones del menú, con Aprender apuntando a su última pantalla. */
export function useNavItems() {
  const learning = useSyncExternalStore(subscribe, lastSection, () => DEFAULT);
  return NAV_ITEMS.map((item) => (item.href === DEFAULT ? { ...item, href: learning } : item));
}
