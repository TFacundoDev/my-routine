import { describe, expect, it } from "vitest";
import { createEntity } from "@/shared/domain/entity";
import { DEFAULT_ACTIVITIES, englishDay } from "./activities";
import { answerCard, describeCard, playableWords, minutesOn, moveWord, practiceQueue, roundSummary, sortWords, startRound, wordStatus, type EnglishSession, type Word, drillCards } from "./english";
import { parseMeanings } from "./meanings";

const word = (patch: Partial<Word>): Word => createEntity<Word>({ word: "deploy", translation: "", sentence: "", learned: false, position: null, ...patch });

describe("estado de las palabras", () => {
  it("queda pendiente si le falta traducción u oración", () => {
    expect(wordStatus(word({}))).toBe("pending");
    expect(wordStatus(word({ translation: "desplegar" }))).toBe("pending");
  });

  it("una oración entera solo necesita su traducción", () => {
    const whole = word({ word: "Are you coming later?" });
    expect(wordStatus(whole)).toBe("pending");
    expect(wordStatus({ ...whole, translation: "¿Venís más tarde?" })).toBe("review");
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
    expect(day.missing).toEqual(["speaking", "writing", "vocabulary"]);
    expect(day.complete).toBe(false);
  });

  it("se cumple con todos los tipos y la meta de minutos", () => {
    const day = englishDay([s("series", 25), s("ai-chat", 20), s("practice-words", 10), s("think-aloud", 10), s("write-day", 10)], 60, activities);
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
    const day = englishDay([s("series", 40), s("practice-words", 20), s("write-day", 5)], 60, sinHablar);
    expect(day.missing).toEqual([]);
    expect(day.complete).toBe(true);
  });

  it("lo hecho con una actividad quitada conserva su nombre", () => {
    const quitada = activities.map((a) => (a.key === "series" ? { ...a, deletedAt: "2026-12-16T00:00:00.000Z" } : a));
    expect(englishDay([s("series", 25)], 60, quitada).done[0]?.title).toBe("A series with English subtitles");
  });
});

describe("prioridad de las palabras", () => {
  const ready = (id: string, day: number, position: number | null = null): Word => {
    const at = `2026-12-${10 + day}T00:00:00.000Z`;
    return { ...word({ word: id, translation: "t", sentence: "s", position }), id, createdAt: at, updatedAt: at };
  };
  const ids = (words: Word[]) => words.map((w) => w.id);
  /** Mueve y devuelve cómo queda la lista, y cuántas se guardaron. */
  const move = (words: Word[], from: string, to: string) => {
    const list = sortWords(words);
    const changed = moveWord(list, from, to);
    return { list: sortWords(list.map((w) => changed.find((c) => c.id === w.id) ?? w)), saved: changed.length };
  };

  it("sin ordenar, la más nueva va primero; mover una arriba guarda solo esa", () => {
    const words = [ready("a", 1), ready("b", 2), ready("c", 3)];
    expect(ids(sortWords(words))).toEqual(["c", "b", "a"]);
    const { list, saved } = move(words, "a", "c");
    expect(ids(list)).toEqual(["a", "c", "b"]);
    expect(saved).toBe(1);
  });

  it("cualquier movimiento deja la lista como se soltó", () => {
    let words = ["a", "b", "c", "d", "e"].map((id, i) => ready(id, i));
    for (const [from, to] of [[0, 3], [4, 0], [2, 1], [1, 4], [3, 0], [0, 1], [0, 4], [3, 2]] as const) {
      const before = sortWords(words);
      const expected = ids(before).filter((id) => id !== before[from]!.id);
      expected.splice(to, 0, before[from]!.id);
      words = move(words, before[from]!.id, before[to]!.id).list;
      expect(ids(words)).toEqual(expected);
    }
  });

  it("una palabra nueva no se pone arriba de las que ordenaste", () => {
    const { list } = move([ready("a", 1), ready("b", 2)], "a", "b");
    expect(ids(sortWords([...list, ready("nueva", 9)]))).toEqual(["a", "nueva", "b"]);
  });

  it("en el juego salen primero las de arriba, y las demás siguen rotando", () => {
    const top = Array.from({ length: 7 }, (_, i) => ready(`p${i}`, 15, i));
    const rest = [ready("reciente", 9), ready("olvidada", 0)];
    expect(ids(practiceQueue([...rest, ...top], 7))).toEqual(["p0", "p1", "p2", "p3", "p4", "olvidada", "reciente"]);
    expect(ids(practiceQueue(rest))).toEqual(["olvidada", "reciente"]);
  });
});

describe("práctica intensiva", () => {
  const word = (id: string) => ({
    id,
    word: id,
    translation: "t",
    sentence: "s",
    learned: false,
    position: null,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    deletedAt: null,
  });

  it("repite cada palabra sin ponerla dos veces seguidas", () => {
    const cards = drillCards([word("a"), word("b"), word("c")], 4);
    expect(cards).toHaveLength(12);
    expect(cards.filter((c) => c.id === "a")).toHaveLength(4);
    expect(cards.every((c, i) => c.id !== cards[i + 1]?.id)).toBe(true);
  });

  it("la que ya sabés no vuelve a salir", () => {
    const round = answerCard(startRound(drillCards([word("a"), word("b")], 3, () => 0.9)), "known");
    expect(round.cards.slice(1).some((c) => c.id === round.cards[0]!.id)).toBe(false);
  });

  it("se puede jugar con todas las no aprendidas: primero las que tienen significado", () => {
    const words = [word("b"), { ...word("sin"), translation: "" }, word("a"), { ...word("sabida"), learned: true }];
    expect(playableWords(words).map((w) => w.id)).toEqual(["a", "b", "sin"]);
  });

  it("el significado escrito en una tarjeta vale para todas las veces que sale", () => {
    const sin = { ...word("whereas"), translation: "" };
    const round = describeCard(startRound([sin, word("a"), sin]), "mientras que");
    expect(round.cards.map((c) => c.translation === "mientras que")).toEqual([true, false, true]);
  });

  it("lee la respuesta pegada sin pisar lo que ya estaba", () => {
    const words = [
      { ...word("bottleneck"), translation: "", sentence: "" },
      { ...word("deploy"), translation: "desplegar", sentence: "" },
    ];
    const reply = "Acá van:\n| bottleneck | cuello de botella | It is the bottleneck. |\n- **deploy** | implementar | We deploy today.\nother | x | y";
    expect(parseMeanings(reply, words)).toEqual([
      { id: "bottleneck", word: "bottleneck", translation: "cuello de botella", sentence: "It is the bottleneck." },
      { id: "deploy", word: "deploy", translation: "desplegar", sentence: "We deploy today." },
    ]);
  });
});
