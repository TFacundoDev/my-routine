import { describe, expect, it } from "vitest";
import { createEntity } from "@/shared/domain/entity";
import { DEFAULT_ACTIVITIES, englishDay } from "./activities";
import { answerCard, minutesOn, missingLabel, practiceQueue, roundSummary, startRound, wordStatus, type EnglishSession, type Word } from "./english";

const word = (patch: Partial<Word>): Word => createEntity<Word>({ word: "deploy", translation: "", sentence: "", learned: false, ...patch });

describe("estado de las palabras", () => {
  it("queda pendiente si le falta traducción u oración", () => {
    expect(wordStatus(word({}))).toBe("pending");
    expect(wordStatus(word({ translation: "desplegar" }))).toBe("pending");
    expect(missingLabel(word({ translation: "desplegar" }))).toBe("Falta tu oración");
    expect(missingLabel(word({}))).toBe("Falta la traducción y tu oración");
  });

  it("pasa a repasar cuando está completa y a aprendida cuando la marcás", () => {
    const complete = word({ translation: "desplegar", sentence: "We deploy on Fridays." });
    expect(wordStatus(complete)).toBe("review");
    expect(wordStatus({ ...complete, learned: true })).toBe("learned");
  });

  it("el juego usa solo las palabras que estás practicando (completas y no aprendidas)", () => {
    const queue = practiceQueue([word({}), word({ translation: "x" }), word({ translation: "y", sentence: "z" }), word({ translation: "y", sentence: "z", learned: true })]);
    expect(queue).toHaveLength(1);
  });

  it("en el juego, lo que no te salió vuelve una vez al final de la ronda", () => {
    const a = word({ word: "a", translation: "x", sentence: "y" });
    const b = word({ word: "b", translation: "x", sentence: "y" });
    let round = startRound([a, b]);
    round = answerCard(round, "missed");
    expect(round.cards.map((c) => c.word)).toEqual(["a", "b", "a"]);
    round = answerCard(round, "keep");
    round = answerCard(round, "missed");
    expect(round.cards).toHaveLength(3);
    expect(round.index).toBe(3);
    expect(roundSummary(round)).toEqual({ missed: 1, keep: 1, known: 0 });
  });

  it("suma los minutos del día", () => {
    const s = (minutes: number) => createEntity<EnglishSession>({ date: "2026-11-30", activityKey: "a", minutes });
    expect(minutesOn([s(15), s(20)])).toBe(35);
  });
});

describe("inglés del día", () => {
  const s = (activityKey: string, minutes: number) => ({ activityKey, minutes });
  const activities = DEFAULT_ACTIVITIES.map((a) => ({ ...a, deletedAt: null }));

  it("con los minutos no alcanza: hace falta una actividad de cada tipo", () => {
    const day = englishDay([s("series", 25), s("tech-video", 20), s("dictation", 15)], 60, activities);
    expect(day.minutes).toBe(60);
    expect(day.missing).toEqual(["speaking", "vocabulary"]);
    expect(day.complete).toBe(false);
  });

  it("se cumple con los tres tipos y la meta de minutos", () => {
    const day = englishDay([s("series", 25), s("ai-chat", 20), s("practice-words", 10), s("think-aloud", 10)], 60, activities);
    expect(day.missing).toEqual([]);
    expect(day.complete).toBe(true);
  });

  it("lista lo que hiciste con sus minutos, sumando si una actividad se anotó dos veces", () => {
    const day = englishDay([s("series", 25), s("ai-chat", 20), s("series", 10)], 60, activities);
    expect(day.done.map((a) => `${a.key} ${a.minutes}`)).toEqual(["series 35", "ai-chat 20"]);
    expect(day.done.every((a) => a.title.length > 0)).toBe(true);
  });

  it("solo marca como hechos los tipos que practicaste, aunque no tengas actividades", () => {
    expect([...englishDay([s("series", 25)], 60, activities).doneCategories]).toEqual(["listening"]);
    const empty = englishDay([], 30, []);
    expect(empty.missing).toEqual([]);
    expect(empty.doneCategories.size).toBe(0);
    expect(empty.complete).toBe(false);
  });

  it("si quitás todas las actividades de un tipo, ese tipo deja de faltar", () => {
    const sinHablar = activities.map((a) => (a.category === "speaking" ? { ...a, deletedAt: "2026-12-16T00:00:00.000Z" } : a));
    const day = englishDay([s("series", 40), s("practice-words", 20)], 60, sinHablar);
    expect(day.missing).toEqual([]);
    expect(day.complete).toBe(true);
  });

  it("lo hecho con una actividad quitada conserva su nombre", () => {
    const quitada = activities.map((a) => (a.key === "series" ? { ...a, deletedAt: "2026-12-16T00:00:00.000Z" } : a));
    expect(englishDay([s("series", 25)], 60, quitada).done[0]?.title).toBe("Serie con subtítulos en inglés");
  });
});
