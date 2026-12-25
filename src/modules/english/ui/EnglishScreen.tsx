"use client";

import { useState } from "react";
import { useIsDesktop } from "@/shared/hooks/use-media-query";
import { Button, Fab, Icon, Sheet, TabPanel, Tabs, useToast, type IconName } from "@/shared/ui";
import { useWordMutations, useWords } from "../application/use-english";
import { DRILL_WORDS, wordStatus } from "../domain/english";
import { ActivitiesPanel } from "./ActivitiesPanel";
import { EnglishToday } from "./EnglishToday";
import { DrillSetup } from "./DrillSetup";
import { usePlayableWords, WordGame, type GameMode } from "./WordGame";
import { WordsPanel, type WordFilter } from "./WordsPanel";

type Section = "practice" | "words";

/**
 * Inglés: arriba lo que llevás hoy. En la compu, practicar y tus palabras lado a lado;
 * en el celular, en pestañas.
 */
export function EnglishScreen() {
  const toast = useToast();
  const isDesktop = useIsDesktop();
  const { data: words = [] } = useWords();
  const { add, remove } = useWordMutations();
  const [section, setSection] = useState<Section>("practice");
  const [filter, setFilter] = useState<WordFilter>("pending");
  const [menu, setMenu] = useState<"choose" | "word" | "drill" | null>(null);
  const [game, setGame] = useState<GameMode | null>(null);
  const playable = usePlayableWords();
  const [draft, setDraft] = useState("");

  const pending = words.filter((w) => wordStatus(w) === "pending").length;
  const wordsVisible = isDesktop || section === "words";

  const addWord = (raw: string) => {
    const text = raw.trim();
    if (!text) return;
    add.mutate(text, {
      onSuccess: (created) => {
        setFilter("pending");
        toast.show({
          message: `«${created.word}» anotada. Tocala para completarla.`,
          action: wordsVisible ? { label: "Deshacer", onClick: () => remove.mutate(created.id) } : { label: "Ver", onClick: () => setSection("words") },
        });
      },
    });
  };

  const wordsPanel = <WordsPanel filter={filter} onFilterChange={setFilter} onAdd={addWord} />;

  return (
    <div className="flex flex-col gap-3 pt-2 pb-44 lg:pb-12">
      <EnglishToday />
      {isDesktop ? (
        <div className="grid grid-cols-2 items-start gap-6">
          <section aria-labelledby="practice-title" className="flex flex-col gap-2">
            <h2 id="practice-title" className="font-display text-xl font-bold">
              Practicar
            </h2>
            <ActivitiesPanel />
          </section>
          <section aria-labelledby="words-title" className="flex flex-col gap-2">
            <h2 id="words-title" className="font-display text-xl font-bold">
              Mis palabras
            </h2>
            {wordsPanel}
          </section>
        </div>
      ) : (
        <>
          <Tabs
            idPrefix="english"
            label="Secciones de inglés"
            value={section}
            onChange={setSection}
            tabs={[
              { value: "practice", label: "Practicar" },
              { value: "words", label: "Mis palabras", badge: pending },
            ]}
          />
          <TabPanel idPrefix="english" value={section}>
            {section === "practice" ? <ActivitiesPanel /> : wordsPanel}
          </TabPanel>
        </>
      )}

      {/* Un solo botón: anotar una palabra o jugar. */}
      <Fab label="Anotar o jugar" onClick={() => setMenu("choose")} />
      <Sheet
        open={menu !== null}
        onClose={() => setMenu(null)}
        title={menu === "word" ? "Anotar una palabra" : menu === "drill" ? "Pocas palabras, muchas veces" : "¿Qué querés hacer?"}
      >
        {menu === "choose" && (
          <div className="flex flex-col gap-3">
            <MenuOption icon="edit" title="Anotar una palabra" text="Va a Mis palabras para completarla después." onClick={() => setMenu("word")} />
            <div className="flex flex-col gap-1.5">
              <h3 className="text-[13px] font-bold tracking-wider text-muted uppercase">Jugar</h3>
              <MenuOption
                icon="learn"
                title="Flashcards"
                text={playable === 0 ? "Completá la traducción y la oración de una palabra para jugar." : `${playable} ${playable === 1 ? "palabra" : "palabras"} para practicar`}
                disabled={playable === 0}
                onClick={() => {
                  setMenu(null);
                  setGame({ kind: "normal" });
                }}
              />
              <MenuOption
                icon="learn"
                title={`Elegir ${DRILL_WORDS} y repetirlas`}
                text="Para fijarlas: cada una pasa varias veces."
                disabled={playable === 0}
                onClick={() => setMenu("drill")}
              />
            </div>
          </div>
        )}
        {menu === "drill" && (
          <DrillSetup
            onStart={(ids) => {
              setMenu(null);
              setGame({ kind: "drill", ids });
            }}
          />
        )}
        {menu === "word" && (
          <form
            className="flex flex-col gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              addWord(draft);
              setDraft("");
              setMenu(null);
            }}
          >
            <input
              aria-label="Palabra"
              autoFocus
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Ej. bottleneck"
              autoCapitalize="none"
              className="h-13 rounded-xl border border-line bg-surface px-3.5 text-base"
            />
            <p className="text-[13px] text-muted">Después la completás en Mis palabras.</p>
            <Button type="submit" variant="primary" size="lg" disabled={!draft.trim()}>
              Anotar
            </Button>
          </form>
        )}
      </Sheet>
      <WordGame mode={game} onClose={() => setGame(null)} />
    </div>
  );
}

function MenuOption({ icon, title, text, disabled = false, onClick }: { icon: IconName; title: string; text: string; disabled?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="flex min-h-16 cursor-pointer items-center gap-3 rounded-2xl border border-line bg-surface px-3.5 py-3 text-left hover:bg-surface-muted disabled:cursor-default disabled:opacity-55 disabled:hover:bg-surface"
    >
      <span className="flex size-10 flex-none items-center justify-center rounded-xl bg-accent-soft text-accent-ink">
        <Icon name={icon} size={22} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-[15px] font-semibold">{title}</span>
        <span className="text-[13px] text-muted">{text}</span>
      </span>
      {!disabled && <Icon name="chevronRight" size={18} className="flex-none text-muted" />}
    </button>
  );
}
