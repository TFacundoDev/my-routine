import { version } from "../package.json";
import { expect, overflowOf, test } from "./fixtures";

const change = (kind: string, en: string) => ({ kind, en, es: `${en} (es)` });

test("el aviso de versión nueva cuenta qué trae", async ({ page, start }) => {
  const asked: string[] = [];
  await page.route("**/api/version*", (route) => {
    asked.push(new URL(route.request().url()).searchParams.get("since") ?? "");
    const changes = [change("fix", "Arreglo uno"), change("new", "Algo nuevo"), change("better", "Algo mejor"), change("fix", "Arreglo dos"), change("fix", "Arreglo tres")];
    return route.fulfill({ json: { version: "otra", releases: [{ version: "99.0.0", date: "2027-01-01", changes }] } });
  });
  await start();
  const notice = page.getByRole("status", { name: "There's a new version" });
  await expect(notice).toBeVisible();
  // Lo nuevo primero, y no más de cuatro.
  await expect(notice.getByRole("listitem")).toHaveText([/Algo nuevo/, /Algo mejor/, /Arreglo uno/, /Arreglo dos/]);
  await expect(notice.getByText("And 1 more, in Settings → What's new.")).toBeVisible();
  expect(asked[0]).toBe(version);
  expect(await overflowOf(page)).toEqual({ page: 0, buttons: [] });
  await notice.getByRole("button", { name: "Later" }).click();
  await expect(notice).toHaveCount(0);
});

test("sin novedades escritas, el aviso igual aparece", async ({ page, start }) => {
  await page.route("**/api/version*", (route) => route.fulfill({ json: { version: "otra" } }));
  await start();
  await expect(page.getByRole("status", { name: "There's a new version" }).getByRole("button", { name: "Update" })).toBeVisible();
});

test("la versión publicada responde solo lo que le falta a la app abierta", async ({ page, request, start }) => {
  const since = async (from: string) => ((await (await request.get(`/api/version?since=${from}`)).json()) as { releases: Array<{ version: string }> }).releases;
  expect(await since(version)).toEqual([]);
  expect((await since("0.0.1"))[0]?.version).toBe(version);

  await start();
  await page.goto("/ajustes#news");
  await expect(page.getByText(`Version ${version}`)).toBeVisible();
});
