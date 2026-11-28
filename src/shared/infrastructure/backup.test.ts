import { beforeEach, describe, expect, it } from "vitest";
import { createEntity, type BaseEntity } from "../domain/entity";
import { createBackup, InvalidBackupError, restoreBackup } from "./backup";
import { AppDatabase, setDbForTesting, type StoredRecord } from "./db";

interface Word extends BaseEntity {
  word: string;
}

describe("respaldo", () => {
  let db: AppDatabase;

  beforeEach(async () => {
    db = new AppDatabase(`test-${crypto.randomUUID()}`);
    setDbForTesting(db);
  });

  it("exporta e importa todos los datos sin perder nada", async () => {
    const word = createEntity<Word>({ word: "throughput" });
    await db.words.put(word as unknown as StoredRecord);

    const backup = await createBackup();
    expect(backup.tables.words).toHaveLength(1);

    await db.words.clear();
    await restoreBackup(JSON.parse(JSON.stringify(backup)));

    const restored = await db.words.toArray();
    expect(restored).toEqual([word]);
  });

  it("rechaza archivos que no son respaldos", async () => {
    await expect(restoreBackup({ hola: "mundo" })).rejects.toBeInstanceOf(InvalidBackupError);
  });

  it("no toca los datos si el respaldo es inválido", async () => {
    const word = createEntity<Word>({ word: "deploy" });
    await db.words.put(word as unknown as StoredRecord);
    await expect(restoreBackup({ app: "otra" })).rejects.toThrow();
    expect(await db.words.count()).toBe(1);
  });
});
