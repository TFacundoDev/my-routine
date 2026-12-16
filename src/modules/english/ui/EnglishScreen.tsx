"use client";

import Link from "next/link";
import { useState } from "react";
import { useIsDesktop } from "@/shared/hooks/use-media-query";
import { Button, Fab, Sheet, TabPanel, Tabs, useToast } from "@/shared/ui";
import { useWordMutations, useWords } from "../application/use-english";
import { wordStatus, type WordStatus } from "../domain/english";
import { ActivitiesPanel } from "./ActivitiesPanel";
import { EnglishToday } from "./EnglishToday";
import { WordsPanel } from "./WordsPanel";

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
  const [filter, setFilter] = useState<WordStatus>("pending");
  const [sheetOpen, setSheetOpen] = useState(false);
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
          message: `«${created.word}» va a Pendientes`,
          action: wordsVisible ? { label: "Deshacer", onClick: () => remove.mutate(created.id) } : { label: "Ver", onClick: () => setSection("words") },
        });
      },
    });
  };

  const wordsPanel = <WordsPanel filter={filter} onFilterChange={setFilter} onAdd={addWord} />;

  return (
    <div className="flex flex-col gap-3 pt-2 pb-44 lg:pb-12">
      <EnglishToday />
      <Link href="/ajustes" className="self-end text-[13px] font-semibold text-accent">
        Editar actividades y palabras
      </Link>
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

      {/* En el celular, desde Practicar se anota rápido con el botón flotante; en Mis palabras está el campo arriba. */}
      {!wordsVisible && <Fab label="Anotar una palabra" onClick={() => setSheetOpen(true)} />}
      <Sheet open={sheetOpen} onClose={() => setSheetOpen(false)} title="Anotar una palabra">
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            addWord(draft);
            setDraft("");
            setSheetOpen(false);
          }}
        >
          <input
            aria-label="Palabra"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Ej. bottleneck"
            autoCapitalize="none"
            className="h-13 rounded-xl border border-line bg-surface px-3.5 text-base"
          />
          <p className="text-[13px] text-muted">Va a Pendientes en Mis palabras.</p>
          <Button type="submit" variant="primary" size="lg">
            Anotar
          </Button>
        </form>
      </Sheet>
    </div>
  );
}
