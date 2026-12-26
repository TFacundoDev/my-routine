"use client";

import { useState } from "react";
import { t } from "@/shared/i18n";
import { HeroInput, Sheet, SheetActions } from "@/shared/ui";
import { inferBlockKind, inferMealSlot, isValidEnd, padTime, unpadTime, type Block, type BlockKind } from "../../domain/settings";
import { ActionPicker } from "../ActionPicker";
import { blockLook } from "../block-look";
import { TimeField } from "../TimeField";

interface BlockSheetProps {
  block: Block | null;
  isNew: boolean;
  /** Hasta cuándo dura si no se le pone un final. */
  autoEnd: string | null;
  onClose: () => void;
  onSave: (block: Block) => void;
  onRemove: (block: Block) => void;
}

/** Todo lo de un bloque en una sola ventana: nombre, horario y qué hace al tocarlo en Hoy. */
export function BlockSheet({ block, isNew, onClose, ...form }: BlockSheetProps) {
  return (
    <Sheet open={block !== null} onClose={onClose} title={isNew ? t("New block") : t("Edit block")} focusField={isNew}>
      {block && <BlockForm key={block.id} block={block} isNew={isNew} {...form} />}
    </Sheet>
  );
}

function BlockForm({ block, isNew, autoEnd, onSave, onRemove }: Omit<BlockSheetProps, "block" | "onClose"> & { block: Block }) {
  const [title, setTitle] = useState(block.title);
  const [time, setTime] = useState(padTime(block.time));
  const [end, setEnd] = useState(block.end ? padTime(block.end) : "");
  const [kind, setKind] = useState<BlockKind>(block.kind);
  const [meal, setMeal] = useState(block.meal ?? null);
  const start = unpadTime(time);
  const finish = end ? unpadTime(end) : null;
  const startValid = /^\d{1,2}:\d{2}$/.test(start);
  const endValid = finish === null || (startValid && isValidEnd(start, finish));
  const mealSlot = meal ?? inferMealSlot(title) ?? "lunch";

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!title.trim() || !startValid || !endValid) return;
        onSave({ id: block.id, title: title.trim(), time: start, kind, ...(finish && { end: finish }), ...(kind === "meal" && { meal: mealSlot }) });
      }}
    >
      <HeroInput
        label={t("Name")}
        placeholder={t("Name")}
        tone={blockLook({ kind }).tone}
        value={title}
        onChange={setTitle}
        // El nombre es libre. Solo si el bloque todavía no hace nada, se sugiere algo por el nombre.
        onBlur={() => kind === "generic" && setKind(inferBlockKind(title) ?? "generic")}
      />
      <div className="flex flex-col gap-1.5">
        <div className="grid grid-cols-2 gap-2">
          <TimeField label={t("Starts")} value={time} onChange={setTime} />
          <TimeField label={t("Ends")} optional value={end} onChange={setEnd} />
        </div>
        {!endValid ? (
          <p className="text-[13px] font-semibold text-warn-ink">{t("The end must be after the start.")}</p>
        ) : (
          finish === null && autoEnd && <p className="text-[13px] text-muted">{t("Without an end, it lasts until {time}, when the next one starts.", { time: autoEnd })}</p>
        )}
      </div>

      <ActionPicker kind={kind} meal={mealSlot} onKind={setKind} onMeal={setMeal} />

      <SheetActions
        saveLabel={isNew ? t("Add") : t("Save")}
        disabled={!title.trim() || !startValid || !endValid}
        onDelete={isNew ? undefined : () => onRemove(block)}
        deleteLabel={t("Remove {title}", { title: block.title })}
      />
    </form>
  );
}
