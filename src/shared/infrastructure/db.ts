import Dexie, { type Table } from "dexie";
import type { BaseEntity } from "../domain/entity";

/**
 * Base de datos local (IndexedDB) compartida por todos los módulos.
 *
 * Las tablas guardan registros genéricos: cada módulo valida con sus propios
 * esquemas Zod al leer, en su capa `data/`. Así `shared/` no depende de ningún módulo
 * y la validación ocurre en el borde, como pasará con la base remota.
 *
 * Cambios de esquema: agregar una nueva `version()` (nunca editar las anteriores).
 */
export type StoredRecord = BaseEntity & Record<string, unknown>;

export interface MetaRecord {
  key: string;
  value: unknown;
}

export const TABLES = [
  "settings",
  "dayLogs",
  "setLogs",
  "exerciseSwaps",
  "mealChoices",
  "bodyWeights",
  "englishSessions",
  "words",
  "topics",
  "topicItems",
  "inboxItems",
  "routines",
  "projects",
  "studyLogs",
  "englishActivities",
  "topicCategories",
  "learningNotes",
  "ownMeals",
] as const;

export type TableName = (typeof TABLES)[number];

export class AppDatabase extends Dexie {
  settings!: Table<StoredRecord, string>;
  dayLogs!: Table<StoredRecord, string>;
  setLogs!: Table<StoredRecord, string>;
  exerciseSwaps!: Table<StoredRecord, string>;
  mealChoices!: Table<StoredRecord, string>;
  bodyWeights!: Table<StoredRecord, string>;
  englishSessions!: Table<StoredRecord, string>;
  words!: Table<StoredRecord, string>;
  topics!: Table<StoredRecord, string>;
  topicItems!: Table<StoredRecord, string>;
  inboxItems!: Table<StoredRecord, string>;
  routines!: Table<StoredRecord, string>;
  projects!: Table<StoredRecord, string>;
  studyLogs!: Table<StoredRecord, string>;
  topicCategories!: Table<StoredRecord, string>;
  learningNotes!: Table<StoredRecord, string>;
  englishActivities!: Table<StoredRecord, string>;
  ownMeals!: Table<StoredRecord, string>;
  meta!: Table<MetaRecord, string>;

  constructor(name = "my-routine") {
    super(name);
    this.version(1).stores({
      settings: "id",
      dayLogs: "id, &date",
      setLogs: "id, date, exerciseKey, [exerciseKey+date]",
      exerciseSwaps: "id, &exerciseKey",
      mealChoices: "id, date, [date+meal]",
      bodyWeights: "id, &weekStart",
      englishSessions: "id, date",
      words: "id, createdAt",
      topics: "id, position",
      topicItems: "id, topicId, updatedAt",
      inboxItems: "id, createdAt",
      meta: "key",
    });
    // v2: rutina de gym editable.
    this.version(2).stores({ routines: "id" });
    // v3: proyectos de aprendizaje y lo que se hizo cada día.
    this.version(3).stores({ projects: "id, position", studyLogs: "id, date" });
    // v4: actividades de inglés editables.
    this.version(4).stores({ englishActivities: "id, position" });
    // v5: categorías de temas y notas libres de lo aprendido cada día.
    this.version(5).stores({ topicCategories: "id, position", learningNotes: "id, date" });
    // v6: comidas propias, agregadas a las opciones de cada comida.
    this.version(6).stores({ ownMeals: "id, meal" });
  }

  table_(name: TableName): Table<StoredRecord, string> {
    return this.table(name) as Table<StoredRecord, string>;
  }
}

let instance: AppDatabase | null = null;

/** Instancia única, creada recién cuando se usa (nunca en el servidor). */
export function getDb(): AppDatabase {
  if (!instance) instance = new AppDatabase();
  return instance;
}

/** Solo para tests: usar una base aislada. */
export function setDbForTesting(db: AppDatabase): void {
  instance = db;
}
