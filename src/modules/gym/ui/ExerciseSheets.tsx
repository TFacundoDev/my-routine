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

/** Qué otros ejercicios se pueden hacer en lugar de este. Solo para mirar: se cambia editando la rutina. */
export function OtherOptions({ open, name, options, onClose }: { open: boolean; name: string; options: string[]; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title={t("Other options")}>
      <div className="flex flex-col gap-3">
        <p className="text-[15px]">{t("Instead of {name} you can do:", { name })}</p>
        <ul className="flex flex-col gap-2">
          {options.map((option) => (
            <li key={option} className="flex min-h-15 items-center gap-3 rounded-2xl bg-bg p-2.5 pr-4 text-[15px] font-semibold">
              <IconTile icon="gym" tone="gym" />
              {option}
            </li>
          ))}
        </ul>
        <p className="text-sm text-muted">{t("To replace it, tap “Edit exercises”.")}</p>
      </div>
    </Sheet>
  );
}
