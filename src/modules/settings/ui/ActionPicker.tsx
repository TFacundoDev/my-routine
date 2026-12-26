import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { Icon, TONES, type IconName, type Tone } from "@/shared/ui";
import { BLOCK_ACTIONS, MEAL_SLOTS, type BlockKind, type MealSlot } from "../domain/settings";
import { BLOCK_LOOK, MEAL_ICONS } from "./block-look";

interface ActionPickerProps {
  kind: BlockKind;
  meal: MealSlot;
  onKind: (kind: BlockKind) => void;
  onMeal: (meal: MealSlot) => void;
}

/** Qué abre un bloque al tocarlo en Hoy: cada opción con el ícono y el color de su sección. */
export function ActionPicker({ kind, meal, onKind, onMeal }: ActionPickerProps) {
  return (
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
            onClick={() => onKind(a.value)}
          />
        ))}
      </div>
      {kind === "meal" && (
        <div role="group" aria-label={t("Which meal")} className="grid animate-[fade-in_160ms_ease-out] grid-cols-5 gap-1.5">
          {MEAL_SLOTS.map((m) => (
            <OptionTile key={m.value} small label={m.label} icon={MEAL_ICONS[m.value]} tone="food" active={meal === m.value} onClick={() => onMeal(m.value)} />
          ))}
        </div>
      )}
      <p className="text-[13px] text-muted">{BLOCK_ACTIONS.find((a) => a.value === kind)?.hint}</p>
    </div>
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
