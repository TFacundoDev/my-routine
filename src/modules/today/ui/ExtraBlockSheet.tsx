"use client";

import { useState } from "react";
import { ActionPicker, blockLook, isValidEnd, padTime, TimeField, unpadTime, type BlockKind, type MealSlot } from "@/modules/settings";
import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { minutesOfDay } from "@/shared/lib/dates";
import { newId } from "@/shared/lib/id";
import { HeroInput, Icon, Sheet, SheetActions, Switch, TONES } from "@/shared/ui";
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

/** Para algo nuevo: la próxima media hora, y una hora de duración sin pasarse del día. */
function nextSlot(now: Date): { time: string; end: string } {
  const start = Math.min(Math.ceil(minutesOfDay(now) / 30) * 30, 23 * 60);
  const clock = (minutes: number) => `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;
  return { time: clock(start), end: clock(Math.min(start + 60, 23 * 60 + 59)) };
}

function ExtraBlockForm({ replacing, replaceable, onAdd }: Pick<ExtraBlockSheetProps, "replacing" | "replaceable" | "onAdd">) {
  const [title, setTitle] = useState("");
  const [slot, setSlot] = useState(() => (replacing ? { time: replacing.time, end: replacing.end } : nextSlot(new Date())));
  const [swap, setSwap] = useState(replacing !== null);
  const [replaced, setReplaced] = useState(replacing);
  // Al reemplazar, arranca con la acción del bloque original.
  const [kind, setKind] = useState<BlockKind>(replacing?.kind ?? "generic");
  const [meal, setMeal] = useState<MealSlot>(replacing?.meal ?? "lunch");
  const pick = (block: PlannedBlock) => {
    setReplaced(block);
    setSlot({ time: block.time, end: block.end });
    setKind(block.kind);
    if (block.meal) setMeal(block.meal);
  };

  const name = title.trim();
  const [time, end] = [unpadTime(slot.time), unpadTime(slot.end)];
  const timeValid = isValidEnd(time, end);
  const ready = name !== "" && timeValid && (!swap || replaced !== null);

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!ready) return;
        onAdd({
          id: newId(),
          time,
          end,
          title: name,
          ...(swap && replaced ? { replaces: replaced.id } : {}),
          ...(kind !== "generic" ? { kind } : {}),
          ...(kind === "meal" ? { meal } : {}),
        });
      }}
    >
      <HeroInput label={t("What is it")} placeholder={t("What is it?")} tone={blockLook({ kind }).tone} value={title} onChange={setTitle} />

      {replacing ? (
        <p className="text-[15px] text-muted">{t("Instead of {name}. Tomorrow it's back as usual.", { name: replacing.title })}</p>
      ) : (
        replaceable.length > 0 && (
          <div className="flex flex-col gap-2">
            <Switch checked={swap} onChange={setSwap} label={t("Instead of something else")} className="bg-bg" />
            {swap && (
              <div role="group" aria-label={t("Instead of what")} className="grid animate-[fade-in_160ms_ease-out] grid-cols-2 gap-2">
                {/* Elegido uno, los demás se guardan para no alargar la ventana. Tocarlo de nuevo los vuelve a mostrar. */}
                {(replaced ? [replaced] : replaceable).map((block) => (
                  <ReplaceTile key={block.id} block={block} active={replaced !== null} onClick={() => (replaced ? setReplaced(null) : pick(block))} />
                ))}
              </div>
            )}
          </div>
        )
      )}

      <div className="flex flex-col gap-1.5">
        <div className="grid grid-cols-2 gap-2">
          <TimeField label={t("From")} value={padTime(slot.time)} onChange={(from) => setSlot({ ...slot, time: from })} />
          <TimeField label={t("To")} value={padTime(slot.end)} onChange={(to) => setSlot({ ...slot, end: to })} />
        </div>
        {!timeValid && <p className="text-[13px] font-semibold text-warn-ink">{t("The end time must be after the start.")}</p>}
      </div>

      <ActionPicker kind={kind} meal={meal} onKind={setKind} onMeal={setMeal} />

      <SheetActions saveLabel={swap ? t("Replace just today") : t("Add to today")} disabled={!ready} />
    </form>
  );
}

/** Un bloque de hoy que se puede cambiar por lo nuevo. */
function ReplaceTile({ block, active, onClick }: { block: PlannedBlock; active: boolean; onClick: () => void }) {
  const { tone, icon } = blockLook(block);
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "flex min-h-15 min-w-0 cursor-pointer items-center gap-2.5 rounded-2xl px-3 py-2 text-left transition-[background-color,transform] active:scale-95",
        active ? cn("col-span-2", TONES[tone].solid) : "bg-bg text-ink",
      )}
    >
      {icon && <Icon name={icon} size={20} className={cn("flex-none", !active && TONES[tone].text)} />}
      <span className="flex min-w-0 flex-col">
        <span className="text-[15px] leading-tight font-semibold break-words">{block.title}</span>
        <span className={cn("text-[13px]", !active && "text-muted")}>{block.time}</span>
      </span>
      {active && <Icon name="close" size={18} className="ml-auto flex-none" />}
    </button>
  );
}
