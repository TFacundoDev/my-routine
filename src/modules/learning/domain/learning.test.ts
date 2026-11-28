import { describe, expect, it } from "vitest";
import { createEntity } from "@/shared/domain/entity";
import { nextStatus, topicProgress, type TopicItem } from "./learning";

describe("aprendizaje", () => {
  it("el estado rota: por aprender → aprendiendo → aprendido → por aprender", () => {
    expect(nextStatus(0)).toBe(1);
    expect(nextStatus(1)).toBe(2);
    expect(nextStatus(2)).toBe(0);
  });

  it("cuenta lo aprendido de un tema", () => {
    const item = (status: 0 | 1 | 2) =>
      createEntity<TopicItem>({ topicId: crypto.randomUUID(), title: "x", status });
    expect(topicProgress([item(2), item(1), item(0), item(2)])).toEqual({ learned: 2, total: 4 });
  });
});
