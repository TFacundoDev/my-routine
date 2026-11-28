import { env } from "@/shared/config/env";
import { LocalWorkoutRepository } from "./local-workout.repository";
import type { WorkoutRepository } from "./workout.repository";

let repository: WorkoutRepository | null = null;

export function getWorkoutRepository(): WorkoutRepository {
  if (!repository) {
    switch (env.storageDriver) {
      case "local":
        repository = new LocalWorkoutRepository();
        break;
    }
  }
  return repository;
}
