import { describe, expect, it } from "vitest";
import { bestEnglishVoice } from "./voice";

const voice = (name: string, lang: string) => ({ name, lang });

describe("la voz que lee en inglés", () => {
  it("nunca usa una voz de otro idioma: enseñaría mal la pronunciación", () => {
    expect(bestEnglishVoice([voice("Google español", "es-AR"), voice("Mónica", "es-ES")])).toBeNull();
    expect(bestEnglishVoice([])).toBeNull();
  });

  it("prefiere la que suena natural, y después la de Estados Unidos", () => {
    const voices = [voice("Daniel", "en-GB"), voice("Samantha", "en-US"), voice("Google UK English Female", "en-GB")];
    expect(bestEnglishVoice(voices)?.name).toBe("Google UK English Female");
    expect(bestEnglishVoice(voices.slice(0, 2))?.name).toBe("Samantha");
    expect(bestEnglishVoice([...voices, voice("Google US English", "en-US")])?.name).toBe("Google US English");
  });

  it("entiende el idioma como lo escriben algunos Android", () => {
    expect(bestEnglishVoice([voice("Inglés", "en_US")])?.lang).toBe("en_US");
  });
});
