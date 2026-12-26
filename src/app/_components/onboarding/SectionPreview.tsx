import type { ReactNode } from "react";
import { routineName } from "@/modules/gym";
import { WEEKDAYS_SHORT } from "@/shared/lib/dates";
import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { Icon, TONES, type IconName, type Tone } from "@/shared/ui";
import type { SectionId } from "./sections";

/** Un ejemplo de cada sección, dibujado como se ve en la app. Es solo para mirar: no se toca ni lo lee el lector de pantalla. */
export function SectionPreview({ id }: { id: SectionId }) {
  return (
    <div aria-hidden="true" className="pointer-events-none flex h-56 flex-col justify-center gap-2 rounded-3xl bg-line-soft p-4 select-none md:h-72 md:p-6">
      {PREVIEWS[id]}
    </div>
  );
}

/** Como un bloque de Hoy: el cuadradito con su ícono, lleno del color de la sección cuando está hecho. */
function Row({ icon, tone, title, hint, done = false, end }: { icon: IconName; tone: Tone; title: string; hint: string; done?: boolean; end?: ReactNode }) {
  return (
    <div className="flex min-h-14 items-center gap-3 rounded-2xl bg-surface px-3">
      <span
        className={cn(
          "flex size-10 flex-none items-center justify-center rounded-xl border-2",
          done ? cn(TONES[tone].solid, "border-transparent") : cn("border-line bg-bg", TONES[tone].text),
        )}
      >
        <Icon name={done ? "check" : icon} size={20} strokeWidth={done ? 3 : 2} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className={cn("truncate text-[15px] font-semibold", done && "text-muted line-through")}>{title}</span>
        <span className="truncate text-[13px] text-muted">{hint}</span>
      </span>
      {end}
    </div>
  );
}

function Box({ checked }: { checked: boolean }) {
  return (
    <span className={cn("flex size-6 flex-none items-center justify-center rounded-md border-2", checked ? "border-ok bg-ok text-white" : "border-line")}>
      {checked && <Icon name="check" size={14} strokeWidth={3} />}
    </span>
  );
}

const more = <Icon name="more" size={18} className="flex-none text-muted" />;
const WEEK = [100, 75, 100, 50, 25, 0, 0];

const PREVIEWS: Record<SectionId, ReactNode> = {
  today: (
    <>
      <Row icon="sunrise" tone="food" title={t("Breakfast")} hint="8:00" done end={more} />
      <Row icon="talk" tone="accent" title={t("English")} hint="10:00" end={more} />
      <Row icon="gym" tone="gym" title={t("Gym")} hint="18:30" end={more} />
    </>
  ),
  food: (
    <>
      <div className="flex flex-col gap-3 rounded-2xl bg-food p-4 text-bg">
        <span className="flex items-baseline gap-2">
          <span className="font-display text-3xl font-bold">74</span>
          <span className="text-sm font-semibold">{t("/ {grams} g protein", { grams: 120 })}</span>
        </span>
        <span className="flex h-3 overflow-hidden rounded-full bg-bg/25">
          <span className="w-3/5 rounded-full bg-bg" />
        </span>
      </div>
      <Row icon="sun" tone="food" title={t("Lunch")} hint={t("Chicken with rice")} done={false} end={<span className="text-sm font-bold">45 g</span>} />
    </>
  ),
  gym: (
    <div className="flex flex-col gap-3 rounded-2xl bg-gym p-4 text-bg">
      <span className="font-display text-xl leading-tight font-bold">{routineName("Barbell bench press")}</span>
      <span className="flex gap-2">
        {[1, 2, 3].map((n) => (
          <span key={n} className={cn("flex size-8 items-center justify-center rounded-full border-2 border-bg text-sm font-bold", n === 1 && "bg-bg text-gym")}>
            {n === 1 ? <Icon name="check" size={16} strokeWidth={3} /> : n}
          </span>
        ))}
      </span>
      <span className="grid grid-cols-2 gap-2 text-center font-display text-lg font-bold">
        <span className="rounded-xl bg-bg/20 py-1.5">40 kg</span>
        <span className="rounded-xl bg-bg/20 py-1.5">10 {t("reps")}</span>
      </span>
      <span className="rounded-xl bg-bg py-2.5 text-center text-sm font-bold text-gym">{t("Finish set {index}", { index: 2 })}</span>
    </div>
  ),
  english: (
    <div className="flex flex-col gap-4 rounded-2xl bg-accent p-5 text-center text-bg">
      <span className="flex flex-col gap-0.5">
        <span className="font-display text-3xl font-bold">branch</span>
        <span className="text-base">rama</span>
      </span>
      <span className="flex items-center justify-center gap-2 rounded-xl bg-bg py-2.5 text-sm font-bold text-accent">
        <Icon name="play" size={16} />
        {t("Play")}
      </span>
    </div>
  ),
  learning: (
    <div className="flex flex-col gap-1.5 rounded-2xl bg-surface p-3">
      <span className="flex items-center gap-2.5 pb-1 font-display text-lg font-bold">
        <span className="flex size-9 items-center justify-center rounded-xl bg-learn-soft text-learn-ink">
          <Icon name="folder" size={18} />
        </span>
        {t("My project")}
      </span>
      {[
        { text: t("Dark mode"), done: true },
        { text: t("Export to PDF"), done: false },
      ].map(({ text, done }) => (
        <span key={text} className={cn("flex min-h-11 items-center gap-3 rounded-xl bg-bg px-3 text-[15px]", done && "text-muted line-through")}>
          <Box checked={done} />
          {text}
        </span>
      ))}
    </div>
  ),
  progress: (
    <div className="flex flex-col gap-3 rounded-2xl bg-ok p-4 text-white">
      <span className="font-display text-lg font-bold">{t("This week")}</span>
      <span className="grid grid-cols-7 gap-1.5 text-center text-[13px] font-semibold">
        {WEEK.map((done, i) => (
          <span key={i} className="flex flex-col gap-1.5">
            <span className="flex h-24 flex-col justify-end overflow-hidden rounded-lg bg-white/20">
              <span className="rounded-lg bg-white" style={{ height: `${done}%` }} />
            </span>
            {WEEKDAYS_SHORT[i]}
          </span>
        ))}
      </span>
    </div>
  ),
};
