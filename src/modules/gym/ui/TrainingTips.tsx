"use client";

import { useState } from "react";
import { ChipGroup, Sheet } from "@/shared/ui";
import { GOAL_TIPS, type TrainingGoal } from "../domain/tips";

/** Panel de consejos: elegís qué querés lograr y te muestra cómo entrenar para eso. */
export function TrainingTips({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [goal, setGoal] = useState<TrainingGoal>("muscle");
  const current = GOAL_TIPS.find((g) => g.goal === goal) ?? GOAL_TIPS[0]!;
  return (
    <Sheet open={open} onClose={onClose} title="Consejos para entrenar">
      <div className="flex flex-col gap-3">
        <span className="text-[13px] text-muted">¿Qué querés lograr?</span>
        <ChipGroup label="Objetivo" value={goal} onChange={setGoal} options={GOAL_TIPS.map((g) => ({ value: g.goal, label: g.label }))} columns={2} />
        <section aria-live="polite" className="flex flex-col gap-2 rounded-xl bg-bg px-3 py-3">
          <p className="text-sm font-semibold">{current.intro}</p>
          <ul className="flex list-disc flex-col gap-1.5 pl-4 text-sm text-muted">
            {current.tips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </section>
        <p className="text-[13px] text-muted">Para la técnica de cada ejercicio, abrilo y tocá «Cómo hacerlo».</p>
      </div>
    </Sheet>
  );
}
