"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Cuenta regresiva en segundos (para el descanso entre series). */
export function useCountdown() {
  const [remaining, setRemaining] = useState(0);
  const [total, setTotal] = useState(1);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const stop = useCallback(() => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    setRemaining(0);
  }, []);

  const start = useCallback((seconds: number) => {
    if (timer.current) clearInterval(timer.current);
    setTotal(seconds);
    setRemaining(seconds);
    timer.current = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          if (timer.current) clearInterval(timer.current);
          timer.current = null;
          return 0;
        }
        return r - 1;
      });
    }, 1000);
  }, []);

  useEffect(() => () => {
    if (timer.current) clearInterval(timer.current);
  }, []);

  const label = `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, "0")}`;
  return { remaining, total, running: remaining > 0, label, start, stop };
}
