"use client";

import { useState } from "react";
import { Button, Fab, PageHeader, Sheet, TabPanel, Tabs, useToast } from "@/shared/ui";
import { useWordMutations, useWords } from "../application/use-english";
import { wordStatus, type WordStatus } from "../domain/english";
import { ActivitiesPanel } from "./ActivitiesPanel";
import { WordsPanel } from "./WordsPanel";

type Section = "practice" | "words";

export function EnglishScreen() {
  const toast = useToast();
  const { data: words = [] } = useWords();
  const { add, remove } = useWordMutations();
  const [section, setSection] = useState<Section>("practice");
  const [filter, setFilter] = useState<WordStatus>("pending");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [draft, setDraft] = useState("");

  const pending = words.filter((w) => wordStatus(w) === "pending").length;

  const addWord = () => {
    const text = draft.trim();
    if (!text) return;
    add.mutate(text, {
      onSuccess: (created) => {
        setFilter("pending");
        toast.show({
          message: `«${created.word}» va a Pendientes`,
          action: section === "words" ? { label: "Deshacer", onClick: () => remove.mutate(created.id) } : { label: "Ver", onClick: () => setSection("words") },
        });
      },
    });
    setDraft("");
    setSheetOpen(false);
  };

  return (
    <div className="flex flex-col gap-3 pb-44 lg:pb-28">
      <PageHeader title="Inglés" />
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
        {section === "practice" ? <ActivitiesPanel /> : <WordsPanel filter={filter} onFilterChange={setFilter} />}
      </TabPanel>

      <Fab label="Anotar una palabra" onClick={() => setSheetOpen(true)} />
      <Sheet open={sheetOpen} onClose={() => setSheetOpen(false)} title="Anotar una palabra">
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            addWord();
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
          <p className="text-[13px] text-muted">Va a Pendientes en Mis palabras. La traducís cuando tengas un rato.</p>
          <Button type="submit" variant="primary" size="lg">
            Anotar
          </Button>
        </form>
      </Sheet>
    </div>
  );
}
