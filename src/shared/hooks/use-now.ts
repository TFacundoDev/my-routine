"use client";

import { useEffect, useState } from "react";

/** Hora actual que se actualiza sola cada `intervalMs` (por defecto, cada minuto). */
export function useNow(intervalMs = 60_000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}
