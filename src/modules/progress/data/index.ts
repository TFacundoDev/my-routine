import { env } from "@/shared/config/env";
import type { BodyWeightRepository } from "./body-weight.repository";
import { LocalBodyWeightRepository } from "./local-body-weight.repository";

let repository: BodyWeightRepository | null = null;

export function getBodyWeightRepository(): BodyWeightRepository {
  if (!repository) {
    switch (env.storageDriver) {
      case "local":
        repository = new LocalBodyWeightRepository();
        break;
    }
  }
  return repository;
}
