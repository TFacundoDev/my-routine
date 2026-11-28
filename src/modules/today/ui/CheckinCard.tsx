"use client";

import { cn } from "@/shared/lib/cn";

interface CheckinCardProps {
  sleepOk: boolean | null;
  energy: number | null;
  onSleep: (ok: boolean) => void;
  onEnergy: (value: number) => void;
}

const pill = (active: boolean) =>
  cn(
    "min-w-11 h-11 cursor-pointer rounded-xl border text-sm font-semibold",
    active ? "border-inverse bg-inverse text-inverse-ink" : "border-line bg-surface text-ink",
  );

/** Aparece a la mañana y desaparece cuando se responden las dos preguntas. */
export function CheckinCard({ sleepOk, energy, onSleep, onEnergy }: CheckinCardProps) {
  return (
    <section aria-label="Cómo arrancás el día" className="flex flex-col gap-2.5 rounded-2xl border-2 border-line-soft bg-surface p-3.5">
      <p className="text-[15px] font-semibold">Buen día. ¿Cómo arrancás?</p>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] text-muted">Dormí bien</span>
        <div className="flex gap-1.5">
          <button type="button" aria-pressed={sleepOk === true} className={pill(sleepOk === true)} onClick={() => onSleep(true)}>
            Sí
          </button>
          <button type="button" aria-pressed={sleepOk === false} className={pill(sleepOk === false)} onClick={() => onSleep(false)}>
            No
          </button>
        </div>
      </div>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] text-muted">Energía</span>
        <div className="flex gap-1.5" role="group" aria-label="Energía del 1 al 5">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" aria-pressed={energy === n} className={pill(energy === n)} onClick={() => onEnergy(n)}>
              {n}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
