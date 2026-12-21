"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { EnglishSettings } from "@/modules/english";
import { RoutineSetup } from "@/modules/gym";
import { LearningSetup } from "@/modules/learning";
import { FoodPreferences } from "@/modules/nutrition";
import { CalendarSection, GoalsSection, ScheduleSection, useSettings, useUpdateSettings } from "@/modules/settings";
import { Button, ProgressBar } from "@/shared/ui";

interface Step {
  id: string;
  title: string;
  /** Qué es esta parte de la app y para qué sirve. */
  explain: ReactNode;
  /** El editor para armarla ahora (opcional). */
  content?: ReactNode;
}

const Points = ({ items }: { items: string[] }) => (
  <ul className="flex list-disc flex-col gap-1 pl-5 text-sm text-muted">
    {items.map((item) => (
      <li key={item}>{item}</li>
    ))}
  </ul>
);

const STEPS: Step[] = [
  {
    id: "welcome",
    title: "Bienvenido a Mi Rutina",
    explain: (
      <>
        <p className="text-[15px]">Tu cuenta arranca vacía: vamos a armar tu rutina paso a paso.</p>
        <Points
          items={[
            "En cada paso te explico una parte de la app y la podés configurar ahí mismo.",
            "Si algo no te interesa, pasá al siguiente. Todo se puede cambiar después en Ajustes.",
            "Cuando no quieras configurar más, tocá «Salir de la guía».",
          ]}
        />
      </>
    ),
  },
  {
    id: "schedule",
    title: "Tu horario",
    explain: (
      <Points
        items={[
          "La pantalla Hoy muestra los bloques de tu día (por ejemplo: desayuno, facultad, gym) y los vas marcando.",
          "Cada bloque tiene un nombre libre y una acción: Gym, Inglés, Comida, Correr o Aprendizaje. La acción decide qué pasa al tocarlo en Hoy.",
          "Las etapas son horarios distintos según la época (por ejemplo, Cursada y Vacaciones). Elegís cuál usar.",
          "El fin de semana tiene su propio horario.",
        ]}
      />
    ),
    content: <ScheduleSection />,
  },
  {
    id: "gym",
    title: "Gym",
    explain: (
      <Points
        items={[
          "Elegí qué días entrenás y los ejercicios de cada día, con sus series y repeticiones.",
          "En Gym anotás el peso de cada serie y la app te sugiere cuándo subir.",
          "Si no vas al gym, dejalo vacío y pasá al siguiente paso.",
        ]}
      />
    ),
    content: <RoutineSetup />,
  },
  {
    id: "food",
    title: "Comida",
    explain: (
      <Points
        items={[
          "En Comida elegís qué comer en cada comida del día, entre opciones con su proteína.",
          "Desmarcá lo que no comés para que no aparezca en las opciones.",
          "La meta de proteína diaria la ajustás en el paso «Tus metas».",
        ]}
      />
    ),
    content: <FoodPreferences />,
  },
  {
    id: "english",
    title: "Inglés",
    explain: (
      <Points
        items={[
          "Armá tus actividades de práctica (escuchar, hablar y vocabulario), cada una con sus minutos.",
          "En Aprender → Inglés las marcás cuando las hacés y se suman los minutos del día.",
          "También podés anotar palabras nuevas y repasarlas con tarjetas.",
        ]}
      />
    ),
    content: <EnglishSettings />,
  },
  {
    id: "learning",
    title: "Aprendizaje",
    explain: (
      <Points
        items={[
          "Temas: lo que querés aprender, dividido en conceptos (por ejemplo, Docker → imágenes, volúmenes…). Podés agruparlos en categorías.",
          "Proyectos: en lo que vas trabajando.",
          "Todo esto después se edita en Aprender → Programación.",
          "En Hoy, el bloque de Aprendizaje te deja anotar qué estudiaste o qué proyecto avanzaste ese día.",
        ]}
      />
    ),
    content: <LearningSetup />,
  },
  {
    id: "calendar",
    title: "Fechas importantes",
    explain: <Points items={["Entregas, finales o lo que quieras recordar.", "Aparecen en Hoy con los días que faltan."]} />,
    content: <CalendarSection />,
  },
  {
    id: "goals",
    title: "Tus metas",
    explain: (
      <Points items={["Proteína por día, minutos de inglés, descanso entre series y kilómetros para correr.", "Podés dejar los valores sugeridos y cambiarlos cuando quieras."]} />
    ),
    content: <GoalsSection />,
  },
  {
    id: "done",
    title: "¡Listo!",
    explain: (
      <>
        <p className="text-[15px]">Ya podés empezar a usar la app.</p>
        <Points items={["Todo lo que armaste se cambia en Ajustes.", "Si querés volver a ver esta guía, está en Ajustes → Mis datos."]} />
      </>
    ),
  },
];

/** Guía de primer uso: aparece en una cuenta nueva hasta que se termina o se sale. */
export function OnboardingGate({ children }: { children: ReactNode }) {
  const { data: settings } = useSettings();
  if (settings?.onboarding !== "pending") return children;
  return <Onboarding />;
}

function Onboarding() {
  const router = useRouter();
  const update = useUpdateSettings();
  const [index, setIndex] = useState(0);
  const step = STEPS[index]!;
  const last = index === STEPS.length - 1;

  const finish = () => {
    update.mutate((s) => ({ ...s, onboarding: "done" }));
    router.push("/hoy");
  };
  const go = (next: number) => {
    setIndex(next);
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="flex flex-col gap-4 pt-4 pb-44 lg:pb-16">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[13px] font-semibold text-muted">
          Guía · paso {index + 1} de {STEPS.length}
        </span>
        {!last && (
          <Button variant="link" className="text-muted" onClick={finish}>
            Salir de la guía
          </Button>
        )}
      </div>
      <ProgressBar value={index + 1} max={STEPS.length} label="Avance de la guía" />

      <section aria-labelledby="onboarding-title" className="flex flex-col gap-3">
        <h1 id="onboarding-title" className="font-display text-[28px] leading-tight font-bold">
          {step.title}
        </h1>
        <div className="flex flex-col gap-2">{step.explain}</div>
      </section>

      {step.content && <section className="max-w-2xl rounded-2xl bg-surface p-4">{step.content}</section>}

      {/* Navegación siempre a mano: abajo en el celular (sobre la barra de pestañas). */}
      <nav
        aria-label="Pasos de la guía"
        className="fixed inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-20 border-t border-line bg-bg/95 px-5 py-3 backdrop-blur lg:static lg:border-0 lg:bg-transparent lg:p-0"
      >
        <div className="mx-auto flex max-w-lg items-center justify-between gap-2 sm:max-w-2xl lg:mx-0">
          <Button variant="ghost" disabled={index === 0} onClick={() => go(index - 1)}>
            Atrás
          </Button>
          {last ? (
            <Button variant="primary" size="lg" onClick={finish}>
              Empezar a usar la app
            </Button>
          ) : (
            <Button variant="primary" size="lg" onClick={() => go(index + 1)}>
              {index === 0 ? "Empezar" : "Siguiente"}
            </Button>
          )}
        </div>
      </nav>
    </div>
  );
}
