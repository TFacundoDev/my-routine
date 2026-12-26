import { timeToMinutes } from "@/shared/lib/dates";
import { currentStage, suggestedName, type Block, type Goals, type Settings } from "./settings";

/** Lo que se ofrece en la bienvenida para armar el primer día. Las tres comidas vienen elegidas: casi todos las hacen. */
export const STARTER_BLOCKS: ReadonlyArray<Pick<Block, "time" | "title" | "kind" | "meal"> & { key: string; picked: boolean }> = [
  { key: "breakfast", time: "8:00", title: suggestedName("Breakfast"), kind: "meal", meal: "breakfast", picked: true },
  { key: "learning", time: "10:00", title: suggestedName("Learning"), kind: "study", picked: false },
  { key: "lunch", time: "13:00", title: suggestedName("Lunch"), kind: "meal", meal: "lunch", picked: true },
  { key: "snack", time: "16:30", title: suggestedName("Snack"), kind: "meal", meal: "snack", picked: false },
  { key: "run", time: "17:30", title: suggestedName("Run"), kind: "run", picked: false },
  { key: "gym", time: "18:30", title: suggestedName("Gym"), kind: "gym", picked: false },
  { key: "english", time: "20:00", title: suggestedName("English"), kind: "english", picked: false },
  { key: "dinner", time: "21:00", title: suggestedName("Dinner"), kind: "meal", meal: "dinner", picked: true },
];

/** Un bloque elegido y a qué hora. */
export interface StarterPick {
  key: string;
  time: string;
}

/** Los bloques elegidos, ordenados por hora. El id dice que los armó la app: así su nombre sigue al idioma. */
export function starterDay(picks: readonly StarterPick[], prefix: "s" | "sw" = "s"): Block[] {
  return picks
    .flatMap(({ key, time }): Block[] => {
      const block = STARTER_BLOCKS.find((b) => b.key === key);
      return block ? [{ id: `${prefix}-${key}`, time, title: block.title, kind: block.kind, ...(block.meal && { meal: block.meal }) }] : [];
    })
    .sort((a, b) => (timeToMinutes(a.time) ?? 0) - (timeToMinutes(b.time) ?? 0));
}

/** La configuración con ese día en la etapa en uso y, si se quiere, también el fin de semana. */
export function withStarterDay(settings: Settings, picks: readonly StarterPick[], weekendToo: boolean): Settings {
  const active = currentStage(settings).id;
  return {
    ...settings,
    stages: settings.stages.map((stage) => (stage.id === active ? { ...stage, blocks: starterDay(picks) } : stage)),
    schedules: { ...settings.schedules, weekend: weekendToo ? starterDay(picks, "sw") : [] },
  };
}

const GOAL_OF: Partial<Record<Block["kind"], keyof Goals>> = { meal: "proteinGrams", english: "englishMinutes", gym: "restSeconds", run: "runKm" };

/** Las metas que tienen sentido para esos bloques: sin gym en el día, no se pregunta por el descanso. */
export function goalsFor(blocks: ReadonlyArray<Pick<Block, "kind">>): Array<keyof Goals> {
  return [...new Set(blocks.flatMap((b) => GOAL_OF[b.kind] ?? []))];
}
