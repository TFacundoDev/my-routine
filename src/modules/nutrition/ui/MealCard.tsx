import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { Icon, type IconName } from "@/shared/ui";
import { splitName } from "../domain/meals";
import type { PhotoKey } from "../domain/photos";
import { MealPhoto } from "./MealPhoto";

interface MealCardProps {
  name: string;
  detail: string;
  protein: number | null;
  active: boolean;
  icon: IconName;
  photo?: PhotoKey;
  /** Tocar la tarjeta: abre el plato o, en una comida propia, la elige. */
  onOpen: () => void;
  /** Elegirla sin abrirla. */
  onPick?: () => void;
  onRemove?: (() => void) | undefined;
}

/** Un plato para elegir: la foto con sus gramos de proteína, el nombre y con qué va. Elegido, se llena de color. */
export function MealCard({ name, detail, protein, active, icon, photo, onOpen, onPick, onRemove }: MealCardProps) {
  const { main, sides } = splitName(name);
  const corner = "absolute top-0.5 right-0.5 flex size-11 cursor-pointer items-center justify-center";
  return (
    <li className="relative">
      <button
        type="button"
        aria-label={protein === null ? name : `${name}, ${protein} g`}
        {...(onPick ? { "aria-haspopup": "true" as const } : { "aria-pressed": active })}
        onClick={onOpen}
        className={cn(
          "flex size-full cursor-pointer flex-col overflow-hidden rounded-2xl text-left transition-[background-color,color,transform] duration-200 active:scale-[0.97]",
          active ? "bg-food text-bg" : "bg-bg",
        )}
      >
        <span className="relative w-full">
          <MealPhoto name={photo} icon={icon} sizes="(min-width: 640px) 240px, 50vw" className="aspect-[4/3] w-full" />
          <span className="absolute bottom-2 left-2 rounded-full bg-surface px-2.5 py-1 font-display text-base leading-none font-bold text-ink tabular-nums">
            {protein ?? "?"} g
          </span>
        </span>
        <span className="flex flex-col gap-0.5 p-3">
          <span className="text-[15px] leading-snug font-semibold break-words">{main}</span>
          {sides && <span className={cn("text-[13px] leading-snug", !active && "text-muted")}>+ {sides}</span>}
          <span className={cn("pt-0.5 text-[13px] font-semibold", !active && "text-food")}>{detail}</span>
        </span>
      </button>
      {onPick && (
        <button type="button" aria-pressed={active} aria-label={t("Choose {name}", { name })} onClick={onPick} className={corner}>
          <span className={cn("flex size-8 items-center justify-center rounded-full shadow-sm", active ? "bg-food text-bg" : "bg-surface text-ink")}>
            <Icon name={active ? "check" : "plus"} size={18} strokeWidth={3} className={cn(active && "animate-[bounce-in_320ms_ease-out]")} />
          </span>
        </button>
      )}
      {onRemove && (
        <button type="button" aria-label={t("Remove {name} from the list", { name })} onClick={onRemove} className={corner}>
          <span className="flex size-8 items-center justify-center rounded-full bg-surface text-danger shadow-sm">
            <Icon name="trash" size={16} />
          </span>
        </button>
      )}
    </li>
  );
}
