import { env } from "@/shared/config/env";
import type { LearningRepository } from "./learning.repository";
import { LocalLearningRepository } from "./local-learning.repository";

let repository: LearningRepository | null = null;

export function getLearningRepository(): LearningRepository {
  if (!repository) {
    switch (env.storageDriver) {
      case "local":
        repository = new LocalLearningRepository();
        break;
    }
  }
  return repository;
}
