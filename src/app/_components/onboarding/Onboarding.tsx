"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  currentStage,
  goalsFor,
  GoalsSection,
  LanguageChoice,
  STARTER_BLOCKS,
  starterDay,
  useSettings,
  useUpdateSettings,
  withStarterDay,
  type Settings,
} from "@/modules/settings";
import { language, t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { Button, Icon } from "@/shared/ui";
import { DayStep, type DayDraft } from "./DayStep";
import { SectionTour } from "./SectionTour";
import { SECTIONS } from "./sections";
import { TryStep } from "./TryStep";

/** Bienvenida: aparece en una cuenta nueva hasta que se termina o se saltea. */
export function OnboardingGate({ children }: { children: ReactNode }) {
  const { data: settings } = useSettings();
  if (settings?.onboarding !== "pending") return children;
  return <Onboarding settings={settings} />;
}

type Step = "language" | "day" | "goals" | "try" | "tour";

const TITLES: Record<Exclude<Step, "tour">, { title: string; text?: string }> = {
  language: { title: t("Choose your language") },
  day: { title: t("Build your day"), text: t("Tap what you do on a normal day.") },
  goals: { title: t("Your goals"), text: t("Leave them like this if you're not sure.") },
  try: { title: t("This is how it works"), text: t("When you do something, tap its box. Try it!") },
};

const hasSchedule = (settings: Settings) => currentStage(settings).blocks.length > 0 || settings.schedules.weekend.length > 0;

/** Una pantalla por paso, a pantalla completa: un título, una cosa para tocar y un botón para seguir. */
function Onboarding({ settings }: { settings: Settings }) {
  const router = useRouter();
  const update = useUpdateSettings();
  // Con un horario ya armado (se volvió a abrir desde Ajustes), ese paso no va: lo pisaría.
  const [steps] = useState<Step[]>(() => (hasSchedule(settings) ? ["language", "goals", "try", "tour"] : ["language", "day", "goals", "try", "tour"]));
  const [index, setIndex] = useState(0);
  // El último paso recorre las secciones de a una, con el mismo botón.
  const [section, setSection] = useState(0);
  const [day, setDay] = useState<DayDraft>(() => ({
    times: Object.fromEntries(STARTER_BLOCKS.map((b) => [b.key, b.time])),
    picked: STARTER_BLOCKS.filter((b) => b.picked).map((b) => b.key),
    weekendToo: true,
  }));

  const title = useRef<HTMLHeadingElement>(null);
  const container = useRef<HTMLDivElement>(null);
  const [moved, setMoved] = useState(false);
  // Al cambiar de paso, el lector de pantalla y la vista arrancan desde el título.
  useEffect(() => {
    if (!moved) return;
    container.current?.scrollTo({ top: 0 });
    title.current?.focus({ preventScroll: true });
  }, [index, section, moved]);

  const step = steps[index] ?? "tour";
  const shown = SECTIONS[section] ?? SECTIONS[0]!;
  const { title: heading, text } = step === "tour" ? shown : TITLES[step];
  const isLast = step === "tour" && section === SECTIONS.length - 1;
  const picks = day.picked.map((key) => ({ key, time: day.times[key] ?? "8:00" }));
  const blocks = steps.includes("day") ? starterDay(picks) : currentStage(settings).blocks;

  const go = (to: number) => {
    setMoved(true);
    setIndex(to);
  };
  const finish = () => {
    update.mutate((s) => ({ ...s, language: s.language ?? language, onboarding: "done" }));
    router.push("/hoy");
  };
  const next = () => {
    if (step === "tour") return isLast ? finish() : setSection(section + 1);
    if (step === "day") update.mutate((s) => withStarterDay(s, picks, day.weekendToo));
    // Sin nada que necesite una meta, ese paso no tiene qué mostrar.
    const skipsGoals = steps[index + 1] === "goals" && goalsFor(blocks).length === 0;
    go(index + (skipsGoals ? 2 : 1));
  };
  const back = () => {
    if (step === "tour" && section > 0) return setSection(section - 1);
    go(index - (steps[index - 1] === "goals" && goalsFor(blocks).length === 0 ? 2 : 1));
  };

  return (
    <div ref={container} className="fixed inset-0 z-40 overflow-y-auto bg-bg">
      {/* Una columna en el celular. En la compu, dos: a la izquierda qué hay que hacer y los botones; a la derecha, dónde se toca. */}
      <div className="mx-auto flex min-h-full max-w-md flex-col px-5 pt-[max(env(safe-area-inset-top),12px)] pb-[max(env(safe-area-inset-bottom),20px)] lg:mx-0 lg:grid lg:max-w-none lg:grid-cols-[minmax(380px,34%)_1fr] lg:grid-rows-[auto_1fr_auto] lg:p-0">
        <header className="flex h-12 flex-none items-center gap-3 lg:col-start-1 lg:h-auto lg:bg-surface lg:px-12 lg:pt-10">
          <button
            type="button"
            aria-label={t("Back")}
            onClick={back}
            className={cn("-ml-2 flex size-11 flex-none cursor-pointer items-center justify-center rounded-full", index === 0 && "invisible lg:hidden")}
          >
            <Icon name="chevronLeft" size={24} />
          </button>
          <div role="progressbar" aria-label={t("Welcome progress")} aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={index + 1} className="flex flex-1 gap-1.5">
            {steps.map((s, i) => (
              <span key={s} className={cn("h-1.5 flex-1 rounded-full transition-colors duration-300", i <= index ? "bg-accent" : "bg-line")} />
            ))}
          </div>
          <Button variant="link" className={cn("flex-none text-muted", isLast && "invisible")} onClick={finish}>
            {t("Skip")}
          </Button>
        </header>

        <div className="flex flex-col gap-1.5 pt-6 lg:col-start-1 lg:justify-center lg:gap-3 lg:bg-surface lg:px-12 lg:py-10">
          <h1 ref={title} tabIndex={-1} className="font-display text-[34px] leading-tight font-bold outline-none lg:text-5xl">
            {heading}
          </h1>
          {text && <p className="text-lg text-muted lg:text-xl">{text}</p>}
        </div>

        <main
          key={step}
          className={cn(
            "flex flex-1 flex-col pt-5 pb-6 lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:items-center lg:justify-center lg:p-12",
            moved && "animate-[step-forward_260ms_ease-out]",
          )}
        >
          <div className={cn("w-full", step === "tour" || step === "day" ? "lg:max-w-3xl" : "lg:max-w-xl")}>
            {/* Elegir otro recarga la app: vuelve a este paso, ya en ese idioma. */}
            {step === "language" && <LanguageChoice value={settings.language ?? language} onChange={(chosen) => update.mutate((s) => ({ ...s, language: chosen }))} />}
            {step === "day" && <DayStep draft={day} onChange={setDay} />}
            {step === "goals" && <GoalsSection only={goalsFor(blocks)} />}
            {step === "try" && <TryStep blocks={blocks.length > 0 ? blocks : starterDay(STARTER_BLOCKS)} />}
            {step === "tour" && <SectionTour current={shown.id} onChange={(id) => setSection(SECTIONS.findIndex((s) => s.id === id))} />}
          </div>
        </main>

        {/* Siempre a la vista, aunque la lista sea larga. */}
        <footer className="sticky bottom-0 -mx-5 bg-bg px-5 pt-3 pb-1 lg:static lg:col-start-1 lg:mx-0 lg:bg-surface lg:px-12 lg:pb-12">
          <Button variant="primary" size="lg" className="w-full" onClick={next}>
            {isLast ? t("Go to my day") : t("Next")}
          </Button>
        </footer>
      </div>
    </div>
  );
}
