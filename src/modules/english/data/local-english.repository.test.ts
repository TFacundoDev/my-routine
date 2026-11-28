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
