"use client";

import { t } from "@/shared/i18n";
import { Icon, IconTile, Sheet } from "@/shared/ui";
import { exerciseTips } from "../domain/tips";

/** Cómo se hace un ejercicio: qué trabaja y las claves de la técnica. */
export function ExerciseTips({ open, name, onClose }: { open: boolean; name: string; onClose: () => void }) {
  const tips = exerciseTips(name);
  return (
    <Sheet open={open} onClose={onClose} title={name}>
      <div className="flex flex-col gap-2">
        {tips.muscles && (
          <p className="flex items-center gap-3 rounded-2xl bg-gym p-4 text-bg">
            <Icon name="gym" size={24} className="flex-none" />
            <span className="font-display text-lg leading-snug font-bold">{tips.muscles.replace(/\.$/, "")}</span>
          </p>
        )}
        <ul className="flex flex-col gap-2">
          {tips.cues.map((cue) => (
            <li key={cue} className="flex items-start gap-3 rounded-2xl bg-bg p-3.5 text-[15px] leading-snug">
              <span className="flex size-6 flex-none items-center justify-center rounded-full bg-gym-soft text-gym-ink">
                <Icon name="check" size={14} strokeWidth={3} />
              </span>
              {cue}
            </li>
          ))}
        </ul>
      </div>
    </Sheet>
  );
}

interface ExerciseSwapProps {
  open: boolean;
  /** El que se está haciendo. */
  current: string;
  /** El de la rutina, para poder volver a él. */
  original: string;
  options: string[];
  onClose: () => void;
  onPick: (option: string) => void;
}

/** Cambiar el ejercicio por otro parecido: arriba el de ahora, abajo por cuál se puede cambiar. */
export function ExerciseSwap({ open, current, original, options, onClose, onPick }: ExerciseSwapProps) {
  return (
    <Sheet open={open} onClose={onClose} title={t("Change exercise")}>
      <div className="flex flex-col gap-2">
        <p className="flex items-center justify-between gap-3 rounded-2xl bg-gym p-4 text-bg">
          <span className="font-display text-lg leading-snug font-bold">{current}</span>
          <span className="flex-none text-sm font-semibold">{t("Now")}</span>
        </p>
        <span aria-hidden="true" className="flex justify-center text-gym">
          <Icon name="swap" size={20} className="rotate-90" />
        </span>
        {options.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => onPick(option)}
            className="flex min-h-15 cursor-pointer items-center gap-3 rounded-2xl bg-bg p-2.5 pr-4 text-left transition-transform active:scale-[0.98]"
          >
            <IconTile icon="gym" tone="gym" />
            <span className="flex min-w-0 flex-col">
              <span className="text-[15px] font-semibold">{option}</span>
              {option === original && <span className="text-[13px] text-muted">{t("The one in your routine")}</span>}
            </span>
          </button>
        ))}
      </div>
    </Sheet>
  );
}
