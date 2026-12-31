import { t } from "@/shared/i18n";
import { cn } from "../lib/cn";
import { TextField } from "./fields";
import { Icon, type IconName } from "./Icon";
import { TONES, type Tone } from "./tones";

/* Las piezas de las ventanas del "+": qué se agrega, dónde va y lo último que se guardó. */

interface KindTilesProps<T extends string> {
  label: string;
  kinds: ReadonlyArray<{ value: T; label: string; icon: IconName; tone: Tone }>;
  value: T;
  onChange: (value: T) => void;
}

/** Qué se va a agregar: un botón con dibujo por cada cosa, del color de su sección. El elegido, a pleno. */
export function KindTiles<T extends string>({ label, kinds, value, onChange }: KindTilesProps<T>) {
  return (
    <div role="group" aria-label={label} className="grid gap-2" style={{ gridTemplateColumns: `repeat(${kinds.length}, minmax(0, 1fr))` }}>
      {kinds.map((kind) => {
        const active = kind.value === value;
        return (
          <button
            key={kind.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(kind.value)}
            className={cn(
              "flex min-h-18 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl px-1 transition-[background-color,transform] active:scale-95",
              active ? TONES[kind.tone].solid : TONES[kind.tone].soft,
            )}
          >
            <Icon name={kind.icon} size={24} />
            <span className="max-w-full truncate text-[13px] font-semibold">{kind.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Uno de los que ya hay (null: ninguno) o el nombre de uno nuevo. */
export type PillChoice = { id: string | null } | { name: string };

interface PillPickerProps {
  label: string;
  options: ReadonlyArray<{ id: string | null; name: string }>;
  value: PillChoice;
  onChange: (value: PillChoice) => void;
  tone: Tone;
  /** Más suave, para lo que solo filtra lo de abajo. */
  soft?: boolean;
  /** Para poder crear uno ahí mismo. */
  create?: { label: string; field: string; placeholder: string };
}

/** Dónde va lo que se agrega: todo a la vista y a un toque, en vez de una lista desplegable. */
export function PillPicker({ label, options, value, onChange, tone, soft = false, create }: PillPickerProps) {
  const isNew = "name" in value;
  const pill = (active: boolean) =>
    cn(
      "flex min-h-11 max-w-full cursor-pointer items-center gap-1.5 rounded-full px-4 text-[15px] font-semibold transition-[background-color,transform] active:scale-95",
      active ? TONES[tone][soft ? "soft" : "solid"] : "bg-bg text-ink",
    );
  return (
    <div className="flex flex-col gap-2">
      <span aria-hidden="true" className="text-[13px] font-medium text-muted">
        {label}
      </span>
      <div role="group" aria-label={label} className="flex flex-wrap gap-2">
        {options.map((option) => {
          const active = !isNew && value.id === option.id;
          return (
            <button key={option.id ?? "none"} type="button" aria-pressed={active} onClick={() => onChange({ id: option.id })} className={pill(active)}>
              <span className="truncate">{option.name}</span>
            </button>
          );
        })}
        {create && (
          <button type="button" aria-pressed={isNew} onClick={() => onChange({ name: "" })} className={pill(isNew)}>
            <Icon name="plus" size={16} strokeWidth={2.5} />
            {create.label}
          </button>
        )}
      </div>
      {create && isNew && <TextField label={create.field} placeholder={create.placeholder} autoFocus value={value.name} onChange={(e) => onChange({ name: e.target.value })} />}
    </div>
  );
}

/** Lo último que se agregó, para deshacerlo sin cerrar la ventana. */
export function JustAdded({ children, onUndo }: { children: string; onUndo: () => void }) {
  return (
    <p role="status" className="flex min-h-10 animate-[fade-in_160ms_ease-out] items-center gap-2 text-sm text-muted">
      <Icon name="check" size={16} strokeWidth={3} className="flex-none text-ok" />
      <span className="min-w-0 flex-1 truncate">{children}</span>
      <button type="button" onClick={onUndo} className="min-h-10 flex-none cursor-pointer px-1 font-semibold text-accent">
        {t("Undo")}
      </button>
    </p>
  );
}
