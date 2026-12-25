import { describe, expect, it } from "vitest";
import {
  currentStage,
  blockSchema,
  upgradeStages,
  STAGES_REVISION,
  inferBlockKind,
  inferMealSlot,
  isValidEnd,
  LEGACY_STAGE_IDS,
  nextBlockTime,
  resolveEnds,
  settingsSchema,
  sortBlocks,
  swapBlockTimes,
  unpadTime,
  type Block,
} from "./settings";
import { defaultSettings } from "./defaults";

describe("tipo de bloque por nombre", () => {
  it("reconoce comidas, inglés, gym y correr", () => {
    expect(inferBlockKind("Almuerzo")).toBe("meal");
    expect(inferBlockKind("Cena y postre")).toBe("meal");
    expect(inferBlockKind("Inglés")).toBe("english");
    expect(inferBlockKind("Gym")).toBe("gym");
    expect(inferBlockKind("Salir a correr")).toBe("run");
    expect(inferBlockKind("Clase de Redes")).toBeNull();
  });
});

describe("orden de los bloques", () => {
  const b = (id: string, time: string): Block => ({ id, time, title: id, kind: "generic" });

  it("se ordenan por hora", () => {
    expect(sortBlocks([b("gym", "19:15"), b("desayuno", "7:00"), b("clase", "10:00")]).map((x) => x.id)).toEqual(["desayuno", "clase", "gym"]);
  });

  it("arrastrar uno sobre otro intercambia sus horarios", () => {
    const swapped = swapBlockTimes([b("ingles", "7:30"), b("gym", "19:15")], "ingles", "gym");
    expect(swapped.map((x) => `${x.id} ${x.time}`)).toEqual(["gym 7:30", "ingles 19:15"]);
  });

  it("arrastrar también intercambia la hora de fin", () => {
    const swapped = swapBlockTimes([{ ...b("ingles", "7:30"), end: "8:00" }, b("gym", "19:15")], "ingles", "gym");
    expect(swapped.map((x) => `${x.id} ${x.time}-${x.end ?? "auto"}`)).toEqual(["gym 7:30-8:00", "ingles 19:15-auto"]);
  });

  it("un bloque nuevo va cuando termina el último", () => {
    expect(nextBlockTime([b("a", "7:00"), b("b", "21:00")])).toBe("22:00");
    expect(nextBlockTime([b("a", "7:00"), { ...b("b", "21:00"), end: "21:30" }])).toBe("21:30");
    expect(nextBlockTime([])).toBe("12:00");
    expect(unpadTime("08:05")).toBe("8:05");
  });
});

describe("hora de fin", () => {
  const b = (time: string, end?: string): Block => ({ id: time, time, ...(end ? { end } : {}), title: time, kind: "generic" });

  it("sin fin cargado, termina cuando empieza el siguiente; el último dura una hora", () => {
    expect(resolveEnds([b("7:00"), b("7:30", "7:45"), b("8:00")])).toEqual(["7:30", "7:45", "9:00"]);
  });

  it("el fin tiene que ser después del inicio", () => {
    expect(isValidEnd("7:00", "7:30")).toBe(true);
    expect(isValidEnd("7:00", "7:00")).toBe(false);
    expect(isValidEnd("7:00", "6:00")).toBe(false);
  });
});

describe("paso al formato de etapas", () => {
  const block = (id: string): Block => ({ id, time: "8:00", title: id, kind: "generic" });
  const legacy = (calendar: Record<string, unknown>, classWeek: Block[][] = [[], [], [], [], [], []]) => {
    const { stages: _s, activeStageId: _a, schedules: _sc, calendar: _c, ...base } = defaultSettings(new Date("2026-11-20T10:00:00Z"));
    return { ...base, schedules: { semester: [block("fin")], vacation: [block("vac")], weekend: [block("finde")] }, classWeek, calendar: { milestones: [], ...calendar } };
  };

  it("vacaciones y fin de año pasan a ser etapas, y queda activa la que tocaba", () => {
    const before = settingsSchema.parse(legacy({ semesterEndsOn: "2099-12-18", classSeason: null }));
    expect(before.stages.map((s) => s.name)).toEqual(["Vacaciones", "Fin de año"]);
    expect(currentStage(before).name).toBe("Fin de año");
    expect(before.schedules.weekend.map((x) => x.id)).toEqual(["finde"]);

    const after = settingsSchema.parse(legacy({ semesterEndsOn: "2000-01-01", classSeason: null }));
    expect(currentStage(after).id).toBe(LEGACY_STAGE_IDS.vacation);
  });

  it("la cursada pasa a ser una etapa con horario por día", () => {
    const week = [[block("lun")], [], [], [], [], []];
    const parsed = settingsSchema.parse(legacy({ semesterEndsOn: "2000-01-01", classSeason: { startsOn: "2000-01-01", endsOn: "2099-01-01" } }, week));
    const stage = currentStage(parsed);
    expect(stage.name).toBe("Cursada");
    expect(stage.perDay).toBe(true);
    expect(stage.week[0]?.map((x) => x.id)).toEqual(["lun"]);
  });

  it("los ajustes ya nuevos no cambian", () => {
    const fresh = defaultSettings();
    expect(settingsSchema.parse(fresh)).toEqual(fresh);
  });
});

describe("acción elegida del bloque", () => {
  it("un bloque de trabajo guardado antes queda sin acción", () => {
    expect(blockSchema.parse({ id: "a", time: "8:00", title: "Bootcamp", kind: "work" }).kind).toBe("generic");
  });

  it("a las comidas guardadas antes se les fija cuál comida es por su nombre", () => {
    expect(blockSchema.parse({ id: "a", time: "21:00", title: "Cena y postre", kind: "meal" }).meal).toBe("dinner");
  });

  it("la comida elegida se respeta aunque el nombre diga otra cosa", () => {
    expect(blockSchema.parse({ id: "a", time: "21:00", title: "Comida fuerte", kind: "meal", meal: "lunch" }).meal).toBe("lunch");
  });

  it("reconoce comidas y estudio en el nombre solo como sugerencia", () => {
    expect(inferMealSlot("Merienda")).toBe("snack");
    expect(inferMealSlot("Pecho y espalda")).toBeNull();
    expect(inferBlockKind("Estudiar Métodos")).toBe("study");
  });
});

describe("arreglo de etapas (una sola vez)", () => {
  const stage = (id: string, name: string) => ({ id, name, perDay: false, blocks: [], week: [[], [], [], [], [], []] });

  it("renombra Fin de año a Libre y agrega Cursada si falta", () => {
    const out = upgradeStages({ stages: [stage("v", "Vacaciones"), stage("f", "Fin de año")] }) as { stages: Array<{ name: string }>; stagesRevision: number };
    expect(out.stages.map((s) => s.name)).toEqual(["Vacaciones", "Libre", "Cursada"]);
    expect(out.stagesRevision).toBe(STAGES_REVISION);
  });

  it("no toca nada si ya se aplicó (borrar Cursada después no la vuelve a crear)", () => {
    const raw = { stages: [stage("v", "Vacaciones")], stagesRevision: STAGES_REVISION };
    expect(upgradeStages(raw)).toBe(raw);
  });

  it("una cuenta nueva arranca vacía, sin etapas de ejemplo agregadas, y con la guía pendiente", () => {
    const parsed = settingsSchema.parse(defaultSettings());
    expect(parsed.stages.map((s) => s.name)).toEqual(["Mi horario"]);
    expect(parsed.stages[0]?.blocks).toEqual([]);
    expect(parsed.calendar.milestones).toEqual([]);
    expect(parsed.onboarding).toBe("pending");
  });

  it("las configuraciones guardadas antes de la guía no la vuelven a mostrar", () => {
    const { onboarding: _o, ...previous } = defaultSettings();
    expect(settingsSchema.parse(previous).onboarding).toBe("done");
  });
});

describe("comidas propias", () => {
  it("una configuración guardada antes de que existieran arranca sin ninguna", () => {
    const { ownMeals: _ownMeals, ...old } = defaultSettings();
    expect(settingsSchema.parse(old).ownMeals).toEqual([]);
  });
});
