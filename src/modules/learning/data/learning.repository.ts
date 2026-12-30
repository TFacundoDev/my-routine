import type { ListLine } from "../domain/text-list";
import type { InboxItem, ItemStatus, LearningNote, Project, ProjectTask, StudyLog, Topic, TopicCategory, TopicItem } from "../domain/learning";

export interface LearningSnapshot {
  topics: Topic[];
  items: TopicItem[];
  inbox: InboxItem[];
  projects: Project[];
  categories: TopicCategory[];
}

export type RestorableKind = "topic" | "item" | "inbox" | "project" | "category" | "note";

/** Un bloque de aprendizaje de Hoy: su id y si es el primero del día (que se queda con lo anotado sin bloque). */
export interface StudyBlockRef {
  id: string;
  first: boolean;
}

/** Dónde se anotó algo del día (el bloque) y, si es de un proyecto, qué idea se hizo. */
export interface StudyRef {
  block?: StudyBlockRef | undefined;
  taskId?: string | undefined;
}

export interface LearningRepository {
  load(): Promise<LearningSnapshot>;
  addTopic(name: string, categoryId?: string | null): Promise<Topic>;
  saveTopic(topic: Topic): Promise<Topic>;
  /** Guarda varios temas juntos (al reordenar arrastrando). */
  saveTopics(topics: Topic[]): Promise<void>;
  addCategory(name: string): Promise<TopicCategory>;
  saveCategory(category: TopicCategory): Promise<TopicCategory>;
  /** Guarda varias categorías o conceptos juntos (al reordenar arrastrando). */
  saveCategories(categories: TopicCategory[]): Promise<void>;
  saveItems(items: TopicItem[]): Promise<void>;
  /** Borra la categoría; sus temas quedan sin categoría. */
  deleteCategory(id: string): Promise<string[]>;
  deleteTopic(id: string): Promise<void>;
  addItem(topicId: string, title: string, status?: ItemStatus): Promise<TopicItem>;
  /** Varios conceptos juntos: quedan al final, en el orden en que vienen. Los hechos entran como aprendidos. */
  addItems(topicId: string, lines: ListLine[]): Promise<TopicItem[]>;
  saveItem(item: TopicItem): Promise<TopicItem>;
  deleteItem(id: string): Promise<void>;
  addInbox(title: string): Promise<InboxItem>;
  deleteInbox(id: string): Promise<void>;
  addProject(name: string): Promise<Project>;
  saveProject(project: Project): Promise<Project>;
  /** Cambia el orden de varios proyectos juntos, sin tocar sus ideas. */
  saveProjectOrder(projects: Array<Pick<Project, "id" | "position">>): Promise<void>;
  /** Cambia las ideas de un proyecto sobre su versión guardada (así dos cambios seguidos no se pisan). */
  updateProjectTasks(id: string, updater: (tasks: ProjectTask[]) => ProjectTask[]): Promise<Project | null>;
  deleteProject(id: string): Promise<void>;
  /** Lo que se hizo de aprendizaje en un día. */
  studyDay(date: string): Promise<StudyLog[]>;
  /** Anota o desanota algo hecho en el día (si ya estaba, lo quita). */
  toggleStudy(date: string, target: StudyLog["target"], refId: string, ref?: StudyRef): Promise<void>;
  /**
   * Tilda una idea como hecha ese día, o la deja pendiente. Con bloque, además queda anotada en ese bloque de Hoy.
   * Destildarla la saca de todo lo anotado ese día.
   */
  setIdeaDone(date: string, projectId: string, taskId: string, done: boolean, block?: StudyBlockRef): Promise<void>;
  /** Notas libres de lo aprendido en un día. */
  notesOn(date: string): Promise<LearningNote[]>;
  /** Notas de un rango de fechas (para el calendario). */
  notesBetween(from: string, to: string): Promise<LearningNote[]>;
  /** Logs de un rango de fechas (para el calendario). */
  studyBetween(from: string, to: string): Promise<StudyLog[]>;
  addNote(date: string, text: string, blockId?: string): Promise<LearningNote>;
  saveNote(note: LearningNote): Promise<LearningNote>;
  deleteNote(id: string): Promise<void>;
  /** Deshace un borrado lógico de cualquier entidad del módulo. */
  restore(kind: RestorableKind, id: string): Promise<void>;
}
