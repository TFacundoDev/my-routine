"use client";

import { useState } from "react";
import { useSettings } from "@/modules/settings";
import { useToday } from "@/shared/hooks/use-today";
import { Button, Fab, PageHeader, ProgressRing, Sheet, TextField, useToast } from "@/shared/ui";
import { useEnglishDay, useWordMutations, useWords } from "../application/use-english";
import { wordStatus } from "../domain/english";
import { ActivitiesPanel } from "./ActivitiesPanel";
import { CompleteWords } from "./CompleteWords";
import { DrillSetup } from "./DrillSetup";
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
      <PageHeader title="Idiomas" aside={<ProgressRing value={day?.minutes ?? 0} max={goal} label="Minutos de inglés de hoy" />} />
      <div className="flex flex-col gap-6 lg:grid lg:grid-cols-2 lg:items-start lg:gap-8">
        <div className="flex flex-col gap-6">
          <ActivitiesPanel />
          <WordDeck onPlay={() => setGame({ kind: "normal" })} onChoose={() => setSheet("choose")} onAdd={() => setSheet("add")} onComplete={() => setSheet("complete")} />
        </div>
        <WordsPanel onComplete={() => setSheet("complete")} />
      </div>

      <Fab label="Anotar una palabra" onClick={() => setSheet("add")} />
      <Sheet open={sheet === "add"} onClose={close} title="Nueva palabra">
        <AddWord onDone={close} />
      </Sheet>
      <Sheet open={sheet === "choose"} onClose={close} title="Pocas palabras, muchas veces">
        <DrillSetup
          onStart={(ids) => {
            close();
            setGame({ kind: "drill", ids });
          }}
        />
      </Sheet>
      <Sheet open={sheet === "complete"} onClose={close} title="Completar con Claude">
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
        void add.mutateAsync(value).then((created) => toast.showUndo(`«${created.word}» anotada`, () => remove.mutate(created.id)));
        onDone();
      }}
    >
      <TextField label="Palabra o frase en inglés" placeholder="Ej. bottleneck" autoCapitalize="none" autoFocus value={text} onChange={(e) => setText(e.target.value)} />
      <Button type="submit" variant="primary" size="lg" disabled={!value}>
        Anotar
      </Button>
    </form>
  );
}
