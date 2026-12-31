"use client";

import { useState } from "react";
import { t } from "@/shared/i18n";
import { KindTiles } from "@/shared/ui";
import { useLearning } from "../application/use-learning";
import { LEARNING_KINDS, type LearningKind } from "../domain/capture";
import { LearningCaptureForm } from "./LearningCaptureForm";

/** El "+" de Aprendizaje: un concepto, un tema o una categoría. Sin temas todavía, se empieza por uno. */
export function LearningCapture({ defaultCategoryId }: { defaultCategoryId: string | null }) {
  const { data } = useLearning();
  const [picked, setPicked] = useState<LearningKind | null>(null);
  const hasTopics = (data?.topics.length ?? 0) > 0;
  const kind = picked ?? (hasTopics ? "concept" : "topic");
  return (
    <div className="flex flex-col gap-4">
      <KindTiles
        label={t("What it is")}
        value={kind}
        onChange={setPicked}
        kinds={[...(hasTopics ? [LEARNING_KINDS.concept] : []), LEARNING_KINDS.topic, LEARNING_KINDS.category]}
      />
      <LearningCaptureForm kind={kind} defaultCategoryId={defaultCategoryId} />
    </div>
  );
}
