"use client";

import { useState } from "react";
import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { Icon, Sheet, type IconName } from "@/shared/ui";
import { GOAL_TIPS, type TrainingGoal } from "../domain/tips";

const ICONS: Record<TrainingGoal, IconName> = { muscle: "gym", strength: "target", fat: "run", basics: "tip" };

/** Consejos según lo que querés lograr: cada uno es un dato grande con una línea que lo explica. */
export function TrainingTips({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [goal, setGoal] = useState<TrainingGoal>("muscle");
  const current = GOAL_TIPS.find((g) => g.goal === goal) ?? GOAL_TIPS[0]!;
  return (
    <Sheet open={open} onClose={onClose} title={t("What's your goal?")}>
      <div className="flex flex-col gap-4">
        <div role="group" aria-label={t("Goal")} className="grid grid-cols-4 gap-2">
          {GOAL_TIPS.map((g) => (
            <button
              key={g.goal}
              type="button"
              aria-pressed={g.goal === goal}
              onClick={() => setGoal(g.goal)}
              className={cn(
                "flex min-h-20 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl px-1 text-center transition-[background-color,transform] active:scale-95",
                g.goal === goal ? "bg-gym text-bg" : "bg-bg text-ink",
              )}
            >
              <Icon name={ICONS[g.goal]} size={24} />
              <span className="text-[13px] leading-tight font-semibold">{g.label}</span>
            </button>
          ))}
        </div>
        <section key={goal} aria-live="polite" className="flex animate-[fade-in_200ms_ease-out] flex-col gap-3">
          <p className="font-display text-lg leading-snug font-bold">{current.intro}</p>
          <ul className="grid grid-cols-2 gap-2">
            {current.tips.map((tip, i) => (
              <li
                key={tip.key}
                className={cn("flex flex-col gap-1 rounded-2xl bg-gym-soft p-3.5 text-gym-ink", i === current.tips.length - 1 && current.tips.length % 2 === 1 && "col-span-2")}
              >
                <span className="font-display text-2xl leading-tight font-bold">{tip.key}</span>
                <span className="text-[13px] leading-snug">{tip.text}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Sheet>
  );
}
