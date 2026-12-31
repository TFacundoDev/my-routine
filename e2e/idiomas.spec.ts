import type { Page } from "@playwright/test";
import { dragRow, entity, expect, savedRows, test } from "./fixtures";

const word = (text: string, changes: Record<string, unknown> = {}) =>
  entity({ word: text, translation: `trad ${text}`, sentence: `A sentence with ${text}.`, learned: false, ...changes });

test("elegir palabras tocándolas, sumar una nueva y jugar solo con esas", async ({ page, start }) => {
  await start({ words: [...["deploy", "thread", "branch"].map((w) => word(w)), word("whereas", { translation: "", sentence: "" })] });
  await page.goto("/idiomas");
  await page.getByRole("button", { name: "Choose words" }).click();
  const choose = page.getByRole("dialog", { name: "Choose words" });
  // Arranca sin nada elegido, para que se entienda que hay que tocar.
  await expect(choose.getByRole("button", { name: "Choose at least one word" })).toBeDisabled();
  await choose.getByRole("button", { name: "Select all 4" }).click();
  await expect(choose.getByRole("button", { name: "Play with 4 words" })).toBeVisible();
  await choose.getByRole("button", { name: "Clear" }).click();
  await choose.getByRole("button", { name: /^deploy/ }).click();
  await choose.getByRole("button", { name: /^thread/ }).click();

  // Una que no está se agrega desde el buscador y queda elegida.
  await choose.getByLabel("Search or add a word").fill("throughput");
  await choose.getByRole("button", { name: "Add “throughput”" }).click();
  await expect(choose.getByRole("button", { name: /^throughput/ })).toHaveAttribute("aria-pressed", "true");

  await choose.getByRole("button", { name: "4 times" }).click();
  await choose.getByRole("button", { name: "Play with 3 words" }).click();
  const game = page.getByRole("dialog", { name: "Word game" });
  await expect(game.getByText("1/12")).toBeVisible();
  // La que ya sabés no vuelve a salir: quedan 8 más la que ya pasó.
  await game.getByRole("button", { name: "Show answer" }).click();
  await game.getByRole("button", { name: /I know it/ }).click();
  await expect(game.getByText("2/9")).toBeVisible();
});

test("una palabra sin significado se juega igual y se completa en la tarjeta", async ({ page, start }) => {
  await start({ words: [word("whereas", { translation: "", sentence: "" })] });
  await page.goto("/idiomas");
  await page.getByRole("button", { name: "Choose words" }).click();
  await page.getByRole("button", { name: "whereas No meaning yet" }).click();
  await page.getByRole("button", { name: "2 times" }).click();
  await page.getByRole("button", { name: "Play with 1 word" }).click();
  const game = page.getByRole("dialog", { name: "Word game" });
  await game.getByRole("button", { name: "Show answer" }).click();
  await game.getByLabel("Meaning").fill("mientras que");
  await game.getByRole("button", { name: /Practice more/ }).click();
  // La segunda vez ya muestra lo que escribiste.
  await game.getByRole("button", { name: "Show answer" }).click();
  await expect(game.getByText("mientras que")).toBeVisible();
  await game.getByRole("button", { name: /Practice more/ }).click();
  await game.getByRole("button", { name: "Finish" }).click();
  await expect(page.getByRole("region", { name: "My words" }).getByText("Add a sentence")).toBeVisible();
});

test("editar una palabra desde su tarjeta: significado, estado y borrar", async ({ page, start }) => {
  await start({ words: [word("deploy")] });
  await page.goto("/idiomas");
  const row = page.getByRole("region", { name: "My words" }).getByRole("button", { name: /^deploy/ });
  const card = page.getByRole("dialog", { name: "Edit card" });
  await row.click();
  await card.getByLabel("Meaning").fill("desplegar");
  await card.getByRole("button", { name: "Save" }).click();
  await expect(row).toContainText("desplegar");

  await row.click();
  await card.getByRole("button", { name: "Learned" }).click();
  await card.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("“deploy” moved to Learned")).toBeVisible();

  await page.getByRole("button", { name: "Learned 1" }).click();
  await row.click();
  await card.getByRole("button", { name: "Delete word" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Delete" }).click();
  await expect(row).toHaveCount(0);
});

test("completar varias palabras pegando la respuesta de Claude", async ({ page, start }) => {
  await start({ words: [word("whereas", { translation: "", sentence: "" }), word("nevertheless", { translation: "", sentence: "" })] });
  await page.goto("/idiomas");
  await page.getByRole("region", { name: "Word deck" }).getByRole("button", { name: "Complete with Claude" }).click();
  await page.getByRole("button", { name: "Copy message (2)" }).click();
  await page.getByLabel("Claude's answer").fill("whereas | mientras que | I use Node whereas he uses .NET.\nnevertheless | sin embargo | Nevertheless, we shipped.");
  await page.getByRole("button", { name: "Save (2)" }).click();
  await expect(page.getByText("2 words completed")).toBeVisible();
  await expect(page.getByText("Practicing 2")).toBeVisible();
});

test("un tipo de práctica queda en verde al marcar una de sus actividades", async ({ page, start }) => {
  await start({ englishActivities: [entity({ key: "a", category: "listening", title: "Podcast", minutes: 15, how: "", why: "", position: 0 })] });
  await page.goto("/idiomas");
  await page.getByRole("button", { name: "Listen", exact: true }).click();
  await page.getByLabel("Mark Podcast").click();
  await expect(page.getByRole("button", { name: "Listen, done today" })).toBeVisible();
  await expect(page.getByRole("progressbar", { name: "English minutes today" })).toHaveAttribute("aria-valuenow", "15");
});

test("anotar una palabra desde el botón + la muestra aunque estés mirando otras", async ({ page, start }) => {
  await start({ words: [word("deploy", { learned: true })] });
  await page.goto("/idiomas");
  await page.getByRole("button", { name: "Learned 1" }).click();
  await page.getByRole("button", { name: "Add a word" }).last().click();
  await page.getByLabel("English word or phrase").fill("throughput");
  await page.getByLabel("Meaning (optional)").fill("rendimiento");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: /^throughput/ })).toBeVisible();
});

test("se agregan varias palabras seguidas sin salir del campo", async ({ page, start }) => {
  await start();
  await page.goto("/idiomas");
  await page.getByRole("button", { name: "Add a word" }).last().click();
  const field = page.getByLabel("English word or phrase");
  for (const text of ["hang out", "sick of", "oops"]) {
    await page.keyboard.type(text);
    if (text === "sick of") await page.getByLabel("Meaning (optional)").fill("harto de");
    await page.keyboard.press("Enter");
    await expect(page.getByText(`“${text}” saved`)).toBeVisible();
    // La ventana sigue abierta, vacía y lista para la próxima.
    await expect(field).toHaveValue("");
    await expect(field).toBeFocused();
    await expect(page.getByLabel("Meaning (optional)")).toHaveValue("");
  }
  await page.getByRole("button", { name: "Undo" }).click();
  await expect.poll(async () => (await savedRows(page, "words")).filter((w) => !w.deletedAt).map((w) => [w.word, w.translation]).sort()).toEqual([
    ["hang out", ""],
    ["sick of", "harto de"],
  ]);
});

test("con el teclado abierto, la ventana queda arriba de él", async ({ page, start }) => {
  await start();
  await page.goto("/idiomas");
  await page.getByRole("button", { name: "Add a word" }).last().click();
  const add = page.getByRole("button", { name: "Add", exact: true });
  await expect(add).toBeVisible();
  // El teclado del celular achica solo la parte visible: se imita un teclado de 300 px.
  const visible = await page.evaluate(() => {
    const height = window.innerHeight - 300;
    Object.defineProperty(window.visualViewport!, "height", { value: height, configurable: true });
    window.visualViewport!.dispatchEvent(new Event("resize"));
    return height;
  });
  await expect
    .poll(async () => {
      const box = (await add.boundingBox())!;
      return box.y + box.height;
    })
    .toBeLessThanOrEqual(visible);
});

test("las palabras se ordenan arrastrando, y las de arriba salen primero en el juego", async ({ page, start }) => {
  const at = (day: number) => ({ createdAt: `2026-11-0${day}T10:00:00.000Z`, updatedAt: `2026-11-0${day}T10:00:00.000Z` });
  await start({ words: [word("deploy", at(1)), word("thread", at(2)), word("branch", at(3))] });
  await page.goto("/idiomas");
  const list = page.getByRole("region", { name: "My words" });
  const rows = list.getByRole("listitem");
  const deck = page.getByRole("region", { name: "Word deck" });
  await expect(rows).toHaveText([/^branch/, /^thread/, /^deploy/]);
  await rows.nth(1).scrollIntoViewIfNeeded();
  await dragRow(page, rows.nth(1), rows.nth(0));
  await expect(rows).toHaveText([/^thread/, /^branch/, /^deploy/]);
  // Soltarla no abre su tarjeta.
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(deck.getByText("thread")).toBeVisible();

  await rows.nth(2).getByRole("button", { name: /^deploy/ }).press("Alt+ArrowUp");
  await expect(rows).toHaveText([/^thread/, /^deploy/, /^branch/]);
  await expect.poll(async () => (await savedRows(page, "words")).filter((w) => w.position !== null && w.position !== undefined).length).toBe(2);
  await page.reload();
  await expect(rows).toHaveText([/^thread/, /^deploy/, /^branch/]);
});

test.describe("escuchar en inglés", () => {
  /** Voces de mentira que anotan lo que leen y siguen "sonando" hasta que se las corta. */
  const fakeVoices = (voices: Array<{ name: string; lang: string }>) => {
    const w = window as unknown as { spoken: Array<{ text: string; rate: number; lang: string }> };
    w.spoken = [];
    class Utterance {
      rate = 1;
      lang = "";
      constructor(public text: string) {}
    }
    Object.defineProperty(window, "SpeechSynthesisUtterance", { value: Utterance });
    Object.defineProperty(window, "speechSynthesis", {
      value: { getVoices: () => voices, cancel: () => undefined, speak: ({ text, rate, lang }: Utterance) => w.spoken.push({ text, rate, lang }) },
    });
  };
  const spoken = (page: Page) => page.evaluate(() => (window as unknown as { spoken: unknown[] }).spoken);
  const SEED = { words: [entity({ word: "latency", translation: "latencia", sentence: "The latency is high.", learned: false })] };

  test("se escucha la palabra, normal y despacio, sin dar vuelta la tarjeta del juego", async ({ page, start }) => {
    await page.addInitScript(fakeVoices, [
      { name: "Español", lang: "es-AR" },
      { name: "Google US English", lang: "en-US" },
    ]);
    await start(SEED);
    await page.goto("/idiomas");
    await page.getByRole("button", { name: "Play", exact: true }).click();
    const game = page.getByRole("dialog", { name: "Word game" });
    const listen = game.getByRole("button", { name: "Listen to “latency”", exact: true });
    await listen.click();
    await expect(listen).toHaveAttribute("aria-pressed", "true");
    await game.getByRole("button", { name: "Listen to “latency” slowly" }).click();
    await expect(listen).toHaveAttribute("aria-pressed", "false");
    await expect(game.getByRole("button", { name: "Show answer" })).toBeVisible();

    await game.getByRole("button", { name: "latency. Tap to see the answer" }).click({ position: { x: 20, y: 20 } });
    await game.getByRole("button", { name: "Listen to “The latency is high.”" }).click();
    expect(await spoken(page)).toEqual([
      { text: "latency", rate: 1, lang: "en-US" },
      { text: "latency", rate: 0.6, lang: "en-US" },
      { text: "The latency is high.", rate: 1, lang: "en-US" },
    ]);
  });

  test("sin una voz en inglés avisa, en vez de leer con una de otro idioma", async ({ page, start }) => {
    await page.addInitScript(fakeVoices, [{ name: "Español", lang: "es-AR" }]);
    await start(SEED);
    await page.goto("/idiomas");
    await page.getByRole("region", { name: "My words" }).getByRole("button", { name: "Listen to “latency”" }).click();
    await expect(page.getByText("This device has no English voice. Add one in its settings.")).toBeVisible();
    expect(await spoken(page)).toEqual([]);
  });
});

test("cada tipo de práctica tiene juegos y páginas, que se abren aparte", async ({ page, start }) => {
  await start();
  await page.goto("/idiomas");
  for (const name of ["Listen", "Speak", "Write", "Words"]) {
    await page.getByRole("group", { name: "Practice types" }).getByRole("button", { name, exact: true }).click();
    const links = page.getByRole("region", { name: "Games and sites" }).getByRole("link");
    await expect(links).toHaveCount(3);
    await expect(links.first()).toHaveAttribute("target", "_blank");
  }
});
