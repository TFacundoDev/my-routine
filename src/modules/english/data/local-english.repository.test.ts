import { beforeEach, describe, expect, it } from "vitest";
import { AppDatabase, setDbForTesting } from "@/shared/infrastructure/db";
import { LocalEnglishRepository } from "./local-english.repository";

describe("inglés (local)", () => {
  beforeEach(() => setDbForTesting(new AppDatabase(`test-${crypto.randomUUID()}`)));

  it("desmarcar una actividad borra solo esa, solo ese día", async () => {
    const repo = new LocalEnglishRepository();
    await repo.logSession("2026-11-30", "series", 25);
    await repo.logSession("2026-11-30", "ai-chat", 20);
    await repo.logSession("2026-12-01", "series", 25);

    await repo.removeSessions("2026-11-30", "series");

    expect((await repo.sessionsBetween("2026-11-30", "2026-11-30")).map((s) => s.activityKey)).toEqual(["ai-chat"]);
    expect(await repo.sessionsBetween("2026-12-01", "2026-12-01")).toHaveLength(1);
  });
});

describe("actividades de inglés (local)", () => {
  beforeEach(() => setDbForTesting(new AppDatabase(`test-${crypto.randomUUID()}`)));

  it("arranca sin actividades; las sugeridas se agregan a pedido y sin repetirse", async () => {
    const repo = new LocalEnglishRepository();
    expect(await repo.activities()).toEqual([]);
    await repo.addSuggestedActivities();
    const count = (await repo.activities()).length;
    expect(count).toBeGreaterThan(0);
    await repo.addSuggestedActivities();
    expect(await repo.activities()).toHaveLength(count);
  });

  it("editar el nombre de una actividad no cambia su clave", async () => {
    const repo = new LocalEnglishRepository();
    await repo.addSuggestedActivities();
    const [first] = await repo.activities();
    await repo.saveActivity({ ...first!, title: "Mi podcast favorito" });
    const edited = (await repo.activities()).find((a) => a.id === first!.id)!;
    expect(edited.title).toBe("Mi podcast favorito");
    expect(edited.key).toBe(first!.key);
  });

  it("una actividad quitada sigue en la lista marcada como borrada y se puede recuperar", async () => {
    const repo = new LocalEnglishRepository();
    const created = await repo.addActivity({ title: "Cantar en inglés", category: "speaking", minutes: 10, how: "", why: "" });
    await repo.deleteActivity(created.id);
    expect((await repo.activities()).find((a) => a.id === created.id)?.deletedAt).not.toBeNull();
    await repo.restoreActivity(created.id);
    expect((await repo.activities()).find((a) => a.id === created.id)?.deletedAt).toBeNull();
  });
});
