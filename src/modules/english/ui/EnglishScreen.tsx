"use client";

import { useState } from "react";
import { useSettings } from "@/modules/settings";
import { useToday } from "@/shared/hooks/use-today";
import { t } from "@/shared/i18n";
import { Fab, PageHeader, ProgressRing, Sheet } from "@/shared/ui";
import { useEnglishDay, useWords } from "../application/use-english";
import { wordStatus, type WordStatus } from "../domain/english";
import { ActivitiesPanel } from "./ActivitiesPanel";
import { AddWord } from "./AddWord";
import { ChooseWords } from "./ChooseWords";
import { CompleteWords } from "./CompleteWords";
import { WordDeck } from "./WordDeck";
import { WordGame, type GameMode } from "./WordGame";
import { WordsPanel } from "./WordsPanel";

/** Idiomas en una sola pantalla: qué practicaste hoy, el mazo para jugar y tus palabras. */
export function EnglishScreen() {
  const { data: settings } = useSettings();
  const goal = settings?.goals.englishMinutes ?? 60;
  const day = useEnglishDay(useToday(), goal);
  const { data: words = [] } = useWords();
  const [sheet, setSheet] = useState<"add" | "choose" | "complete" | null>(null);
  const [game, setGame] = useState<GameMode | null>(null);
  const [filter, setFilter] = useState<WordStatus | null>(null);
  const close = () => setSheet(null);

  return (
    <div className="flex flex-col gap-5 pb-44 lg:pb-28">
      <PageHeader title={t("English")} aside={<ProgressRing value={day?.minutes ?? 0} max={goal} label={t("English minutes today")} />} />
      <div className="flex flex-col gap-6 lg:grid lg:grid-cols-2 lg:items-start lg:gap-8">
        <div className="flex flex-col gap-6">
          <ActivitiesPanel />
          <WordDeck onPlay={() => setGame({ kind: "normal" })} onChoose={() => setSheet("choose")} onAdd={() => setSheet("add")} onComplete={() => setSheet("complete")} />
        </div>
        <WordsPanel filter={filter} onFilter={setFilter} onComplete={() => setSheet("complete")} />
      </div>

      <Fab tone="accent" label={t("Add a word")} onClick={() => setSheet("add")} />
      <Sheet open={sheet === "add"} onClose={close} title={t("New word")}>
        {/* La lista pasa a mostrar la recién anotada, aunque estuvieras mirando otras. */}
        <AddWord onDone={close} onAdded={(word) => setFilter(wordStatus(word))} />
      </Sheet>
      <Sheet open={sheet === "choose"} onClose={close} title={t("Choose words")} focusField={false}>
        <ChooseWords
          onComplete={() => setSheet("complete")}
          onStart={(ids, repeats) => {
            close();
            setGame({ kind: "chosen", ids, repeats });
          }}
        />
      </Sheet>
      <Sheet open={sheet === "complete"} onClose={close} title={t("Complete with Claude")}>
        <CompleteWords words={words.filter((w) => wordStatus(w) === "pending")} onDone={close} />
      </Sheet>
      <WordGame mode={game} onClose={() => setGame(null)} />
    </div>
  );
}
