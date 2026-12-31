import { t } from "@/shared/i18n";
import type { ActivityCategory } from "./activities";

export interface PracticeSite {
  name: string;
  /** Qué se hace ahí. */
  what: string;
  url: string;
}

/** Juegos y páginas para practicar cada cosa. Todas se pueden usar gratis. */
export const PRACTICE_SITES: Record<ActivityCategory, PracticeSite[]> = {
  listening: [
    { name: "LingoClip", what: t("Game: fill in the missing words of a song"), url: "https://lingoclip.com/" },
    { name: "Daily Dictation", what: t("Listen to a sentence and type it"), url: "https://dailydictation.com/" },
    { name: "ELLLO", what: t("Short talks with accents from all over the world"), url: "https://elllo.org/" },
  ],
  speaking: [
    { name: "YouGlish", what: t("Hear a word said by real people on YouTube, and repeat it"), url: "https://youglish.com/" },
    { name: "Speak & Improve", what: t("Answer out loud and Cambridge tells you your level"), url: "https://app.speakandimprove.com/" },
    { name: "Tandem", what: t("Talk to someone who wants to learn Spanish"), url: "https://tandem.net/" },
  ],
  writing: [
    { name: "Write & Improve", what: t("Write a text and Cambridge corrects it"), url: "https://writeandimprove.com/free" },
    { name: "Monkeytype", what: t("Game: type in English against the clock"), url: "https://monkeytype.com/" },
    { name: "British Council", what: t("Emails and messages to copy the style, with exercises"), url: "https://learnenglish.britishcouncil.org/skills/writing" },
  ],
  vocabulary: [
    { name: "Wordshake", what: t("Game: make words in 3 minutes"), url: "https://learnenglish.britishcouncil.org/free-resources/vocabulary/games/wordshake" },
    { name: "Freerice", what: t("Game: choose the meaning; each hit donates rice"), url: "https://play.freerice.com/categories/english-vocabulary" },
    { name: "Knoword", what: t("Game: guess the word from its definition"), url: "https://knoword.com/" },
  ],
};
