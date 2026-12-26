import { t } from "@/shared/i18n";
import type { IconName, Tone } from "@/shared/ui";

export type SectionId = "today" | "food" | "gym" | "english" | "learning" | "progress";

export interface SectionInfo {
  id: SectionId;
  title: string;
  /** Para qué sirve, en una frase. */
  text: string;
  icon: IconName;
  tone: Tone;
  /** Lo que se puede hacer ahí. Pocas y cortas: se entienden mirando el ejemplo. */
  tips: Array<{ icon: IconName; text: string }>;
}

/** El recorrido por la app: lo muestran la bienvenida y la Guía de Ajustes. */
export const SECTIONS: SectionInfo[] = [
  {
    id: "today",
    title: t("Today"),
    text: t("Your whole day, in order."),
    icon: "today",
    tone: "accent",
    tips: [
      { icon: "check", text: t("Tap the box when you've done it.") },
      { icon: "chevronRight", text: t("Tap the block to open it and complete it there.") },
      { icon: "more", text: t("Skip it or change it just for today.") },
      { icon: "plus", text: t("Add something just for today.") },
    ],
  },
  {
    id: "food",
    title: t("Food"),
    text: t("What to eat, and how much protein you have."),
    icon: "food",
    tone: "food",
    tips: [
      { icon: "sun", text: t("Tap a meal and choose a dish.") },
      { icon: "plus", text: t("Add your own dishes.") },
      { icon: "settings", text: t("In Settings, turn off what you don't eat.") },
    ],
  },
  {
    id: "gym",
    title: t("Gym"),
    text: t("Your workout, set by set."),
    icon: "gym",
    tone: "gym",
    tips: [
      { icon: "check", text: t("Enter the kilos and reps, and finish the set.") },
      { icon: "swap", text: t("Machine taken? Change the exercise.") },
      { icon: "edit", text: t("Edit your routine with the pencil.") },
      { icon: "tip", text: t("See how to do it, and tips for your goal.") },
    ],
  },
  {
    id: "english",
    title: t("English"),
    text: t("Practice every day and learn new words."),
    icon: "talk",
    tone: "accent",
    tips: [
      { icon: "headphones", text: t("Listen, speak, write or review words.") },
      { icon: "plus", text: t("Add a word and choose its meaning.") },
      { icon: "play", text: t("Play with your words to remember them.") },
      { icon: "grip", text: t("Press and drag to put the important ones first.") },
    ],
  },
  {
    id: "learning",
    title: t("Learning"),
    text: t("What you study, and your projects."),
    icon: "learn",
    tone: "learn",
    tips: [
      { icon: "learn", text: t("Topics: tap a concept as you learn it.") },
      { icon: "folder", text: t("Projects: write ideas and check them off.") },
      { icon: "copy", text: t("Copy or paste a whole list at once.") },
      { icon: "grip", text: t("Press and drag to reorder.") },
    ],
  },
  {
    id: "progress",
    title: t("Progress"),
    text: t("How your week is going."),
    icon: "progress",
    tone: "ok",
    tips: [
      { icon: "calendar", text: t("Tap any day to see what you did.") },
      { icon: "gym", text: t("Your weights at the gym, week by week.") },
      { icon: "target", text: t("Log your weight once a week.") },
    ],
  },
];
