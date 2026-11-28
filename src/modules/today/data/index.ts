import { env } from "@/shared/config/env";
import type { DayLogRepository } from "./day-log.repository";
import { LocalDayLogRepository } from "./local-day-log.repository";

let repository: DayLogRepository | null = null;

export function getDayLogRepository(): DayLogRepository {
  if (!repository) {
    switch (env.storageDriver) {
      case "local":
        repository = new LocalDayLogRepository();
        break;
    }
  }
  return repository;
}
