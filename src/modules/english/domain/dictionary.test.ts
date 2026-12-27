import { describe, expect, it } from "vitest";
import { hasMeaning, isSentence, mainMeaning, toggleMeaning, toggleTranslation } from "./dictionary";

describe("elegir significados", () => {
  it("se pueden elegir varios y sacar uno, sin tocar lo escrito a mano", () => {
    let translation = toggleMeaning("", "rama");
    translation = toggleMeaning(translation, "sucursal");
    expect(translation).toBe("rama, sucursal");
    expect(toggleMeaning(translation, "rama")).toBe("sucursal");
    expect(toggleMeaning("ramita mía", "rama")).toBe("ramita mía, rama");
  });

  it("reconoce uno ya elegido sin mirar mayúsculas ni tildes", () => {
    expect(hasMeaning("Línea, rama", "linea")).toBe(true);
    expect(hasMeaning("ramal", "rama")).toBe(false);
  });

  it("la oración se pide con el primero", () => {
    expect(mainMeaning(" rama , sucursal")).toBe("rama");
    expect(mainMeaning("  ")).toBe("");
  });

  it("una oración lleva una sola traducción, con sus comas", () => {
    const translation = toggleTranslation("", "Si podés, llamame.");
    expect(translation).toBe("Si podés, llamame.");
    expect(toggleTranslation(translation, "Llamame, si podés.")).toBe("Llamame, si podés.");
    expect(toggleTranslation(translation, "si podés, llamame.")).toBe("");
  });

  it("distingue una oración de una palabra o expresión", () => {
    for (const text of ["What's up?", "Do you want to come over for a hang later"]) expect(isSentence(text)).toBe(true);
    for (const text of ["branch", "etc.", "here for a hang"]) expect(isSentence(text)).toBe(false);
  });
});
