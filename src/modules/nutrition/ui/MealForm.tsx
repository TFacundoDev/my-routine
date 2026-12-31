"use client";

import { useState } from "react";
import { midSentence, t } from "@/shared/i18n";
import { Button, Icon } from "@/shared/ui";

interface MealFormProps {
  mealName: string;
  /** Ya está en la lista: no se vuelve a agregar. */
  isRepeated: (name: string) => boolean;
  /** Queda en la lista, para elegirla cualquier día. */
  onKeep: (name: string, protein: number | null) => void;
  /** Se anota solo por hoy. */
  onToday: (name: string, protein: number | null) => void;
  onCancel: () => void;
}

/** Nombre y proteína aproximada de una comida escrita a mano, y qué hacer con ella. */
export function MealForm({ mealName, isRepeated, onKeep, onToday, onCancel }: MealFormProps) {
  const [name, setName] = useState("");
  const [protein, setProtein] = useState("");
  const grams = protein.trim() === "" ? null : Number(protein);
  const repeated = isRepeated(name);
  const valid = name.trim().length > 0 && !repeated && (grams === null || (Number.isInteger(grams) && grams >= 0 && grams <= 300));
  return (
    <form
      className="flex animate-[fade-in_160ms_ease-out] flex-col gap-2 rounded-2xl bg-bg p-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) onToday(name.trim(), grams);
      }}
    >
      <div className="flex items-center justify-between pl-1">
        <h3 className="font-display text-lg font-bold">{t("Something else")}</h3>
        <button type="button" aria-label={t("Cancel")} onClick={onCancel} className="flex size-11 cursor-pointer items-center justify-center rounded-xl text-muted">
          <Icon name="close" size={18} />
        </button>
      </div>
      <div className="flex gap-2">
        <input
          aria-label={t("What meal")}
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t("e.g. Beef empanadas")}
          className="h-13 min-w-0 flex-1 rounded-xl bg-surface px-3.5 text-base placeholder:text-muted"
        />
        <label className="flex h-13 w-24 flex-none items-center rounded-xl bg-surface pr-3 text-muted outline-accent focus-within:outline-2">
          <input
            aria-label={t("Approximate protein in grams")}
            value={protein}
            onChange={(e) => setProtein(e.target.value)}
            inputMode="numeric"
            placeholder="?"
            className="h-full min-w-0 flex-1 rounded-xl bg-transparent pl-3.5 text-base text-ink placeholder:text-muted focus-visible:outline-none!"
          />
          g
        </label>
      </div>
      {repeated && <p className="px-1 text-[13px] text-warn-ink">{t("It's already on your list.")}</p>}
      <div className="grid grid-cols-2 gap-2">
        <Button className="px-2" disabled={!valid} onClick={() => onKeep(name.trim(), grams)}>
          {t("Add to {meal}", { meal: midSentence(mealName) })}
        </Button>
        <Button type="submit" variant="primary" className="px-2" disabled={!valid}>
          {t("Just today")}
        </Button>
      </div>
    </form>
  );
}
