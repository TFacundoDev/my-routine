import { env } from "@/shared/config/env";
import type { EnglishRepository } from "./english.repository";
import { LocalEnglishRepository } from "./local-english.repository";

let repository: EnglishRepository | null = null;

export function getEnglishRepository(): EnglishRepository {
  if (!repository) {
    switch (env.storageDriver) {
      case "local":
        repository = new LocalEnglishRepository();
        break;
    }
  }
  return repository;
}
