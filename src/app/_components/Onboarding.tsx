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
    title: "Welcome to My Routine",
    explain: (
      <>
        <p className="text-[15px]">Your account starts empty. Let&apos;s build your routine step by step.</p>
        <Points
          items={[
            "Each step explains one part of the app, and you can set it up right there.",
            "Not interested in something? Skip it. You can change everything later in Settings.",
            "When you've had enough, tap “Leave the guide”.",
          ]}
        />
      </>
    ),
  },
  {
    id: "schedule",
    title: "Your schedule",
    explain: (
      <Points
        items={[
          "Today shows the blocks of your day (breakfast, classes, gym…) and you check them off.",
          "Each block has any name you like and an action: Gym, English, Meal, Run or Learning. The action decides what happens when you tap it.",
          "Stages are different schedules for different times of the year (term, holidays). You choose which one to use.",
          "The weekend has its own schedule.",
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
          "Choose your training days and the exercises for each one, with sets and reps.",
          "In Gym you log the weight of each set, and the app tells you when to go up.",
          "If you don't go to the gym, leave it empty and move on.",
        ]}
      />
    ),
    content: <RoutineSetup />,
  },
  {
    id: "food",
    title: "Food",
    explain: (
      <Points
        items={[
          "In Food you choose what to eat for each meal, from options with their protein.",
          "Uncheck what you don't eat so it doesn't show up.",
          "You set your daily protein goal in the “Your goals” step.",
        ]}
      />
    ),
    content: <FoodPreferences />,
  },
  {
    id: "english",
    title: "English",
    explain: (
      <Points
        items={[
          "Set up your practice activities (listening, speaking, writing and words), each with its minutes.",
          "Check them off in Today or in Languages, and the minutes add up.",
          "You can also save new words and review them with cards.",
        ]}
      />
    ),
    content: <EnglishSettings />,
  },
  {
    id: "learning",
    title: "Learning",
    explain: (
      <Points
        items={[
          "Topics: what you want to learn, split into concepts (Docker → images, volumes…). You can group them into categories.",
          "Projects: what you're working on.",
          "You can edit all this later in Learning.",
          "In Today, the Learning block lets you log what you studied or which project you worked on.",
        ]}
      />
    ),
    content: <LearningSetup />,
  },
  {
    id: "calendar",
    title: "Important dates",
    explain: <Points items={["Deadlines, exams or anything you want to remember.", "They show up in Today with the days left."]} />,
    content: <CalendarSection />,
  },
  {
    id: "goals",
    title: "Your goals",
    explain: (
      <Points items={["Daily protein, English minutes, rest between sets and running distance.", "Keep the suggested values and change them whenever you want."]} />
    ),
    content: <GoalsSection />,
  },
  {
    id: "done",
    title: "All set!",
    explain: (
      <>
        <p className="text-[15px]">You&apos;re ready to use the app.</p>
        <Points items={["You can change everything in Settings.", "Want to see this guide again? It's in Settings → My data."]} />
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
          Guide · step {index + 1} of {STEPS.length}
        </span>
        {!last && (
          <Button variant="link" className="text-muted" onClick={finish}>
            Leave the guide
          </Button>
        )}
      </div>
      <ProgressBar value={index + 1} max={STEPS.length} label="Guide progress" />

      <section aria-labelledby="onboarding-title" className="flex flex-col gap-3">
        <h1 id="onboarding-title" className="font-display text-[28px] leading-tight font-bold">
          {step.title}
        </h1>
        <div className="flex flex-col gap-2">{step.explain}</div>
      </section>

      {step.content && <section className="max-w-2xl rounded-2xl bg-surface p-4">{step.content}</section>}

      {/* Navegación siempre a mano: abajo en el celular (sobre la barra de pestañas). */}
      <nav
        aria-label="Guide steps"
        className="fixed inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-20 border-t border-line bg-bg/95 px-5 py-3 backdrop-blur lg:static lg:border-0 lg:bg-transparent lg:p-0"
      >
        <div className="mx-auto flex max-w-lg items-center justify-between gap-2 sm:max-w-2xl lg:mx-0">
          <Button variant="ghost" disabled={index === 0} onClick={() => go(index - 1)}>
            Back
          </Button>
          {last ? (
            <Button variant="primary" size="lg" onClick={finish}>
              Start using the app
            </Button>
          ) : (
            <Button variant="primary" size="lg" onClick={() => go(index + 1)}>
              {index === 0 ? "Start" : "Next"}
            </Button>
          )}
        </div>
      </nav>
    </div>
  );
}
