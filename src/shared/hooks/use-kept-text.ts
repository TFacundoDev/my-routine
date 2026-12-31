"use client";

import { useState } from "react";

const PREFIX = "my-routine:kept:";

function read(key: string): string {
  try {
    return localStorage.getItem(PREFIX + key) ?? "";
  } catch {
    return "";
  }
}

function keep(key: string, value: string): void {
  try {
    if (value) localStorage.setItem(PREFIX + key, value);
    else localStorage.removeItem(PREFIX + key);
  } catch {
    // almacenamiento bloqueado o lleno: queda solo mientras la pantalla está abierta
  }
}

/**
 * Un texto que sigue ahí al cambiar de pantalla o cerrar la app: algo a medio escribir, o qué estaba abierto.
 * Queda en este dispositivo y no se sincroniza. Sin `key` es un estado común. Para usarlo donde ya se leyeron datos
 * guardados: en el servidor no hay nada que recordar.
 */
export function useKeptText(key: string | undefined): [string, (value: string) => void] {
  const [text, setText] = useState(() => (key && typeof window !== "undefined" ? read(key) : ""));
  const change = (value: string) => {
    setText(value);
    if (key) keep(key, value);
  };
  return [text, change];
}

/** Al cerrar sesión: lo que alguien dejó a medio escribir no es de quien entre después. */
export function clearKeptText(): void {
  try {
    Object.keys(localStorage)
      .filter((key) => key.startsWith(PREFIX))
      .forEach((key) => localStorage.removeItem(key));
  } catch {
    // almacenamiento bloqueado: no hay nada guardado
  }
}
