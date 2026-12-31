import { describe, expect, it } from "vitest";
import { createEntity } from "@/shared/domain/entity";
import type { TopicItem } from "./learning";
import { conceptsAsText, ideasAsText, newLines } from "./text-list";

const line = (text: string, done = false) => ({ text, done });

describe("copiar y pegar listas", () => {
  it("copia solo las ideas que faltan", () => {
    const tasks = [
      { id: "1", text: "Login", done: true },
      { id: "2", text: "Modo oscuro", done: false },
    ];
    expect(ideasAsText(tasks)).toBe("- Modo oscuro");
  });

  it("copia los conceptos que faltan aprender, en su orden", () => {
    const item = (title: string, position: number, status: 0 | 1 | 2) => createEntity<TopicItem>({ topicId: "t", title, status, position });
    expect(conceptsAsText([item("Redes", 1, 0), item("Volúmenes", 0, 2), item("Compose", 0, 1)])).toBe("- Compose\n- Redes");
  });

  it("una casilla marcada entra como hecha", () => {
    expect(newLines("- Modo oscuro\n- [x] Login", []).lines).toEqual([line("Modo oscuro"), line("Login", true)]);
  });

  it("entiende viñetas, números y casillas, y no toca lo demás", () => {
    const pasted = "* uno\r\n• dos\n3. tres\n4) cuatro\n- [ ] cinco\n\n   \n2FA con mail\n-5 grados";
    expect(newLines(pasted, []).lines.map((l) => l.text)).toEqual(["uno", "dos", "tres", "cuatro", "cinco", "2FA con mail", "-5 grados"]);
  });

  it("saltea lo que ya está y lo repetido, sin importar mayúsculas ni tildes", () => {
    expect(newLines("volumenes\nRedes\nredes", ["Volúmenes"])).toEqual({ lines: [line("Redes")], repeated: 2 });
  });
});
