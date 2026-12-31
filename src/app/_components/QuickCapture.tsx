"use client";

import { useState } from "react";
import { AddWord } from "@/modules/english";
import { LEARNING_KINDS, LearningCaptureForm, useHasTopics, type LearningKind } from "@/modules/learning";
import { useKeptText } from "@/shared/hooks/use-kept-text";
import { t } from "@/shared/i18n";
import { Fab, KindTiles, Sheet } from "@/shared/ui";

/** Botón "+" de Hoy: anotar una palabra, una idea o algo para aprender, sin salir de Hoy. */
export function QuickCapture() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Fab label={t("Add something")} onClick={() => setOpen(true)} />
      <Sheet open={open} onClose={() => setOpen(false)} title={t("Add something")}>
        <Capture />
      </Sheet>
    </>
  );
}

const LEARNING: LearningKind[] = ["idea", "concept", "topic"];

/** Arriba se elige qué; abajo, sus campos. Abre en lo último que agregaste. */
function Capture() {
  const hasTopics = useHasTopics();
  const [kept, setKind] = useKeptText("add-kind");
  // Sin temas, un concepto no tiene dónde ir.
  const learning = LEARNING.filter((kind) => kind !== "concept" || hasTopics);
  const kind = learning.find((k) => k === kept);
  return (
    <div className="flex flex-col gap-4">
      <KindTiles<LearningKind | "word">
        label={t("What it is")}
        value={kind ?? "word"}
        onChange={setKind}
        kinds={[{ value: "word", label: t("Word"), icon: "talk", tone: "accent" }, ...learning.map((k) => LEARNING_KINDS[k])]}
      />
      {kind ? <LearningCaptureForm kind={kind} /> : <AddWord />}
    </div>
  );
}
