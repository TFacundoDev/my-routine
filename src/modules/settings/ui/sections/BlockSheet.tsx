"use client";

import { useState } from "react";
import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { HeroInput, Icon, Sheet, SheetActions, TONES, type IconName, type Tone } from "@/shared/ui";
import { BLOCK_ACTIONS, inferBlockKind, inferMealSlot, isValidEnd, MEAL_SLOTS, padTime, unpadTime, type Block, type BlockKind } from "../../domain/settings";
import { BLOCK_LOOK, blockLook, MEAL_ICONS } from "../block-look";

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

const timeClass = "h-14 w-full min-w-0 rounded-2xl bg-bg px-4 text-base font-semibold text-ink";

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
          <label className="flex min-w-0 flex-col gap-1.5 text-[15px] font-semibold">
            {t("Starts")}
            <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className={timeClass} />
          </label>
          <label className="flex min-w-0 flex-col gap-1.5 text-[15px] font-semibold">
            <span>
              {t("Ends")} <span className="font-normal text-muted">{t("(optional)")}</span>
            </span>
            <input type="time" aria-label={t("Ends")} value={end} onChange={(e) => setEnd(e.target.value)} className={timeClass} />
          </label>
        </div>
        {!endValid ? (
          <p className="text-[13px] font-semibold text-warn-ink">{t("The end must be after the start.")}</p>
        ) : (
          finish === null && autoEnd && <p className="text-[13px] text-muted">{t("Without an end, it lasts until {time}, when the next one starts.", { time: autoEnd })}</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-[15px] font-semibold">{t("In Today, it opens")}</span>
        <div role="group" aria-label={t("What it opens")} className="grid grid-cols-3 gap-2">
          {BLOCK_ACTIONS.map((a) => (
            <OptionTile
              key={a.value}
              label={a.value === "generic" ? t("Nothing") : a.label}
              icon={BLOCK_LOOK[a.value].icon ?? "check"}
              tone={BLOCK_LOOK[a.value].tone}
              active={kind === a.value}
              onClick={() => setKind(a.value)}
            />
          ))}
        </div>
        {kind === "meal" && (
          <div role="group" aria-label={t("Which meal")} className="grid animate-[fade-in_160ms_ease-out] grid-cols-5 gap-1.5">
            {MEAL_SLOTS.map((m) => (
              <OptionTile key={m.value} small label={m.label} icon={MEAL_ICONS[m.value]} tone="food" active={mealSlot === m.value} onClick={() => setMeal(m.value)} />
            ))}
          </div>
        )}
        <p className="text-[13px] text-muted">{BLOCK_ACTIONS.find((a) => a.value === kind)?.hint}</p>
      </div>

      <SheetActions
        saveLabel={isNew ? t("Add") : t("Save")}
        disabled={!title.trim() || !startValid || !endValid}
        onDelete={isNew ? undefined : () => onRemove(block)}
        deleteLabel={t("Remove {title}", { title: block.title })}
      />
    </form>
  );
}

function OptionTile({ label, icon, tone, active, small = false, onClick }: { label: string; icon: IconName; tone: Tone; active: boolean; small?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl transition-[background-color,transform] active:scale-95",
        small ? "min-h-16 text-[11px]" : "min-h-19 text-[13px]",
        active ? TONES[tone].solid : "bg-bg text-ink",
      )}
    >
      <Icon name={icon} size={small ? 18 : 22} />
      <span className="font-semibold">{label}</span>
    </button>
  );
}
