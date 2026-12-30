import { describe, expect, it } from "vitest";
import { es } from "./es";
import { bilingual, midSentence, plural, t, translate, type Message } from "./translate";

const vars = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe("textos en dos idiomas", () => {
  it("la clave es el texto en inglés; en español sale su traducción", () => {
    expect(translate("en", "Add a word")).toBe("Add a word");
    expect(translate("es", "Add a word")).toBe("Agregar una palabra");
  });

  it("lo que va después de | aclara el sentido y no se muestra", () => {
    expect(translate("en", "Done|status")).toBe("Done");
    expect(translate("es", "Done|status")).toBe("Hecho");
    expect(translate("en", "No titles, no numbering and no extra text.")).toBe("No titles, no numbering and no extra text.");
    expect(translate("en", "word | Spanish translation | short English sentence that uses it")).toContain("| short English");
  });

  it("completa los datos sin tocar lo que escribió la persona", () => {
    expect(t("“{name}” deleted", { name: "a {name} b" })).toBe("“a {name} b” deleted");
  });

  it("elige singular o plural", () => {
    expect(plural(1, "{count} word", "{count} words")).toBe("1 word");
    expect(plural(3, "{count} word", "{count} words")).toBe("3 words");
  });

  it("cada traducción usa los mismos datos que el original", () => {
    const wrong = (Object.keys(es) as Message[]).filter((key) => vars(key).join() !== vars(es[key]).join());
    expect(wrong).toEqual([]);
  });

  it("los nombres guardados pasan al idioma elegido y los propios quedan igual", () => {
    const toSpanish = bilingual({ Lunch: "Almuerzo" }, { Comida: "Lunch" }, "es");
    expect(["Lunch", "Almuerzo", "Comida", "Mi vianda"].map(toSpanish)).toEqual(["Almuerzo", "Almuerzo", "Almuerzo", "Mi vianda"]);
    const toEnglish = bilingual({ Lunch: "Almuerzo" }, { Comida: "Lunch" }, "en");
    expect(["Lunch", "Almuerzo", "Comida", "Mi vianda"].map(toEnglish)).toEqual(["Lunch", "Lunch", "Lunch", "Mi vianda"]);
  });

  it("en medio de una frase, los días en español van en minúscula", () => {
    expect(midSentence("Lunes", "es")).toBe("lunes");
    expect(midSentence("Monday", "en")).toBe("Monday");
  });
});
