"use client";

import { useState } from "react";
import { BLOCK_ACTIONS, isValidEnd, MEAL_SLOTS, padTime, unpadTime, type BlockKind, type MealSlot } from "@/modules/settings";
import { t } from "@/shared/i18n";
import { newId } from "@/shared/lib/id";
import { Button, ChipGroup, Sheet } from "@/shared/ui";
import type { PlannedBlock } from "../domain/day";
import type { ExtraBlock } from "../domain/day-log";

interface ExtraBlockSheetProps {
  open: boolean;
  /** Bloque a reemplazar, si se abrió desde su menú. */
  replacing: PlannedBlock | null;
  /** Lo que se puede reemplazar hoy: bloques del horario que todavía cuentan. */
  replaceable: PlannedBlock[];
  onClose: () => void;
  onAdd: (extra: ExtraBlock) => void;
}

/** Agregar algo solo a hoy, sumándolo o en lugar de un bloque del horario. */
export function ExtraBlockSheet({ open, onClose, ...form }: ExtraBlockSheetProps) {
  return (
    <Sheet open={open} onClose={onClose} title={form.replacing ? t("Replace just today") : t("Add something to today")}>
      <ExtraBlockForm {...form} />
    </Sheet>
  );
}

function ExtraBlockForm({ replacing, replaceable, onAdd }: Pick<ExtraBlockSheetProps, "replacing" | "replaceable" | "onAdd">) {
  const [title, setTitle] = useState("");
  const [time, setTime] = useState(replacing?.time ?? "11:00");
  const [end, setEnd] = useState(replacing?.end ?? "12:00");
  // Bloque que reemplaza ("" = se suma, no reemplaza nada).
  const [replaces, setReplaces] = useState(replacing?.id ?? "");
  // Al reemplazar, arranca con la acción del bloque original.
  const [kind, setKind] = useState<BlockKind>(replacing?.kind ?? "generic");
  const [meal, setMeal] = useState<MealSlot>(replacing?.meal ?? "lunch");
  const takeFrom = (block: PlannedBlock) => {
    setTime(block.time);
    setEnd(block.end);
    setKind(block.kind);
    if (block.meal) setMeal(block.meal);
  };

  return (
    <form
      className="flex flex-col gap-3"
      aria-describedby="extra-hint"
      onSubmit={(e) => {
        e.preventDefault();
        const name = title.trim();
        const from = unpadTime(time);
        const to = unpadTime(end);
        if (!name || !/^\d{1,2}:\d{2}$/.test(from) || !isValidEnd(from, to)) return;
        onAdd({
          id: newId(),
          time: from,
          end: to,
          title: name,
          ...(replaces ? { replaces } : {}),
          ...(kind !== "generic" ? { kind } : {}),
          ...(kind === "meal" ? { meal } : {}),
        });
      }}
    >
      <p id="extra-hint" className="text-[13px] text-muted">
        {t("An appointment, a trip, a night out. It's just for today: tomorrow your schedule is back to normal.")}
      </p>
      <input
        aria-label={t("What is it")}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder={t("e.g. Doctor's appointment")}
        className="h-13 rounded-xl border border-line bg-surface px-3 text-base"
      />
      <div className="grid grid-cols-2 gap-2">
        <label className="flex flex-col gap-1 text-[13px] text-muted">
          {t("From")}
          <input type="time" value={padTime(time)} onChange={(e) => setTime(e.target.value)} className="h-13 rounded-xl border border-line bg-surface px-3 text-base text-ink" />
        </label>
        <label className="flex flex-col gap-1 text-[13px] text-muted">
          {t("To")}
          <input type="time" value={padTime(end)} onChange={(e) => setEnd(e.target.value)} className="h-13 rounded-xl border border-line bg-surface px-3 text-base text-ink" />
        </label>
      </div>
      {!isValidEnd(unpadTime(time), unpadTime(end)) && <p className="text-[13px] text-warn-ink">{t("The end time must be after the start.")}</p>}
      <label className="flex flex-col gap-1 text-[13px] text-muted">
        {t("Does it replace something?")}
        <select
          value={replaces}
          onChange={(e) => {
            const block = replaceable.find((b) => b.id === e.target.value);
            setReplaces(e.target.value);
            if (block) takeFrom(block);
          }}
          className="h-13 rounded-xl border border-line bg-surface px-3 text-base text-ink"
        >
          <option value="">{t("No, add it to today")}</option>
          {replaceable.map((b) => (
            <option key={b.id} value={b.id}>
              {b.title} · {b.time} – {b.end}
            </option>
          ))}
        </select>
      </label>
      {replaces && <p className="-mt-1 text-[13px] text-muted">{t("That block won't count today. Remove the new one and it comes back.")}</p>}
      <ChipGroup
        label={t("What it does")}
        value={kind}
        onChange={setKind}
        columns={3}
        options={BLOCK_ACTIONS.map((a) => ({ value: a.value, label: a.value === "generic" ? t("Simple") : a.label }))}
      />
      <p className="-mt-1 text-[13px] text-muted">{BLOCK_ACTIONS.find((a) => a.value === kind)?.hint}</p>
      {kind === "meal" && <ChipGroup label={t("Which meal")} value={meal} onChange={setMeal} columns={3} options={MEAL_SLOTS} />}
      <Button type="submit" variant="primary" size="lg">
        {replaces ? t("Replace just today") : t("Add to today")}
      </Button>
    </form>
  );
}
