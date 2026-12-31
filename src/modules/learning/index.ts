/** API pública del módulo de aprendizaje de programación. */
export { useHasTopics, useLearnedBetween, useStudyDay, useStudyDoneBlocks } from "./application/use-learning";
export { StudyToday } from "./ui/StudyToday";
export { LEARNING_KINDS, type LearningKind } from "./domain/capture";
export { LearningCaptureForm } from "./ui/LearningCaptureForm";
export { ProjectsScreen } from "./ui/ProjectsScreen";
export { TopicsScreen } from "./ui/TopicsScreen";
export { belongsToBlock } from "./domain/learning";
