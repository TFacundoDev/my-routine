import { env } from "@/shared/config/env";
import { LocalRoutineRepository } from "./local-routine.repository";
import { LocalWorkoutRepository } from "./local-workout.repository";
import type { RoutineRepository } from "./routine.repository";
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

let routineRepository: RoutineRepository | null = null;

export function getRoutineRepository(): RoutineRepository {
  if (!routineRepository) {
    switch (env.storageDriver) {
      case "local":
        routineRepository = new LocalRoutineRepository();
        break;
    }
  }
  return routineRepository;
}
