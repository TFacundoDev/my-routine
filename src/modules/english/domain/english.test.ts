import { describe, expect, it } from "vitest";
import { createEntity } from "@/shared/domain/entity";
import { minutesOn, missingLabel, practiceQueue, wordStatus, type EnglishSession, type Word } from "./english";

const word = (patch: Partial<Word>): Word =>
  createEntity<Word>({ word: "deploy", translation: "", sentence: "", learned: false, ...patch });

describe("estado de las palabras", () => {
  it("queda pendiente si le falta traducción u oración", () => {
    expect(wordStatus(word({}))).toBe("pending");
    expect(wordStatus(word({ translation: "desplegar" }))).toBe("pending");
    expect(missingLabel(word({ translation: "desplegar" }))).toBe("Sin oración");
  });

  it("pasa a repasar cuando está completa y a aprendida cuando la marcás", () => {
    const complete = word({ translation: "desplegar", sentence: "We deploy on Fridays." });
    expect(wordStatus(complete)).toBe("review");
    expect(wordStatus({ ...complete, learned: true })).toBe("learned");
  });

  it("practica solo palabras traducidas y no aprendidas", () => {
    const queue = practiceQueue([word({}), word({ translation: "x" }), word({ translation: "y", learned: true })]);
    expect(queue).toHaveLength(1);
  });

  it("suma los minutos del día", () => {
    const s = (minutes: number) => createEntity<EnglishSession>({ date: "2026-11-30", activityKey: "a", minutes });
    expect(minutesOn([s(15), s(20)])).toBe(35);
  });
});
