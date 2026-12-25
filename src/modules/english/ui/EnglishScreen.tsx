"use client";

import { useState } from "react";
import { useSettings } from "@/modules/settings";
import { useToday } from "@/shared/hooks/use-today";
import { Button, Fab, PageHeader, ProgressRing, Sheet, TextField, useToast } from "@/shared/ui";
import { useEnglishDay, useWordMutations, useWords } from "../application/use-english";
import { wordStatus } from "../domain/english";
import { ActivitiesPanel } from "./ActivitiesPanel";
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
  const close = () => setSheet(null);

  return (
    <div className="flex flex-col gap-5 pb-44 lg:pb-28">
      <PageHeader title="Languages" aside={<ProgressRing value={day?.minutes ?? 0} max={goal} label="English minutes today" />} />
      <div className="flex flex-col gap-6 lg:grid lg:grid-cols-2 lg:items-start lg:gap-8">
        <div className="flex flex-col gap-6">
          <ActivitiesPanel />
          <WordDeck onPlay={() => setGame({ kind: "normal" })} onChoose={() => setSheet("choose")} onAdd={() => setSheet("add")} onComplete={() => setSheet("complete")} />
        </div>
        <WordsPanel onComplete={() => setSheet("complete")} />
      </div>

      <Fab tone="accent" label="Add a word" onClick={() => setSheet("add")} />
      <Sheet open={sheet === "add"} onClose={close} title="New word">
        <AddWord onDone={close} />
      </Sheet>
      <Sheet open={sheet === "choose"} onClose={close} title="Choose words">
        <ChooseWords
          onStart={(ids, repeats) => {
            close();
            setGame({ kind: "chosen", ids, repeats });
          }}
        />
      </Sheet>
      <Sheet open={sheet === "complete"} onClose={close} title="Complete with Claude">
        <CompleteWords words={words.filter((w) => wordStatus(w) === "pending")} onDone={close} />
      </Sheet>
      <WordGame mode={game} onClose={() => setGame(null)} />
    </div>
  );
}

function AddWord({ onDone }: { onDone: () => void }) {
  const { add, remove } = useWordMutations();
  const toast = useToast();
  const [text, setText] = useState("");
  const value = text.trim();
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (!value) return;
        // mutateAsync: el aviso sale aunque la ventana ya se haya cerrado.
        void add.mutateAsync(value).then((created) => toast.showUndo(`“${created.word}” saved`, () => remove.mutate(created.id)));
        onDone();
      }}
    >
      <TextField label="English word or phrase" placeholder="e.g. bottleneck" autoCapitalize="none" autoFocus value={text} onChange={(e) => setText(e.target.value)} />
      <Button type="submit" variant="primary" size="lg" disabled={!value}>
        Add
      </Button>
    </form>
  );
}
