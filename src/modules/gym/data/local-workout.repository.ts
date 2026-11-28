import { createEntity, softDelete, touch } from "@/shared/domain/entity";
import { LocalTable } from "@/shared/infrastructure/local-table";
import { exerciseSwapSchema, hasSetData, setLogSchema, type ExerciseSwap, type SetLog } from "../domain/workout";
import type { WorkoutRepository } from "./workout.repository";

export class LocalWorkoutRepository implements WorkoutRepository {
  private readonly sets = new LocalTable<SetLog>("setLogs", setLogSchema);
  private readonly swapTable = new LocalTable<ExerciseSwap>("exerciseSwaps", exerciseSwapSchema);

  setsByDate(date: string): Promise<SetLog[]> {
    return this.sets.where("date", date);
  }

  setsBetween(from: string, to: string): Promise<SetLog[]> {
    return this.sets.between("date", from, to);
  }

  async lastSession(exerciseKey: string, beforeDate: string, performedAs: string | null): Promise<SetLog[]> {
    const previous = await this.sets.query((t) =>
      t.where("[exerciseKey+date]").between([exerciseKey, ""], [exerciseKey, beforeDate], true, false),
    );
    // Solo sesiones con datos: si un día se marcó sin cargar kg ni reps, se usa la anterior.
    const withData = previous.filter((s) => s.done && hasSetData(s) && s.performedAs === performedAs);
    const lastDate = withData.map((s) => s.date).sort().at(-1);
    return lastDate ? withData.filter((s) => s.date === lastDate) : [];
  }

  saveSet(set: SetLog): Promise<SetLog> {
    return this.sets.put(touch(set, {}));
  }

  swaps(): Promise<ExerciseSwap[]> {
    return this.swapTable.all();
  }

  async setSwap(exerciseKey: string, replacement: string | null): Promise<void> {
    const current = (await this.swapTable.where("exerciseKey", exerciseKey))[0];
    if (replacement === null) {
      if (current) await this.swapTable.put(softDelete(current));
      return;
    }
    // El índice exerciseKey es único: si había uno borrado lógicamente, se reutiliza.
    const existing = current ?? (await this.swapTable.whereIncludingDeleted("exerciseKey", exerciseKey))[0];
    if (existing) await this.swapTable.put({ ...touch(existing, { replacement }), deletedAt: null });
    else await this.swapTable.put(createEntity<ExerciseSwap>({ exerciseKey, replacement }));
  }
}
