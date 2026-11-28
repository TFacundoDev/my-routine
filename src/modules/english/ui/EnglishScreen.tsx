"use client";

import { useState } from "react";
import { useSettings } from "@/modules/settings";
import { todayKey } from "@/shared/lib/dates";
import { Button, ChipGroup, Disclosure, Fab, PageHeader, ProgressBar, Sheet, useToast } from "@/shared/ui";
import { useEnglishMinutes, useLogEnglish, useWordMutations, useWords } from "../application/use-english";
import { ACTIVITIES, CATEGORIES, type ActivityCategory } from "../domain/activities";
import { practiceQueue, wordStatus, type Word, type WordStatus } from "../domain/english";
import { PracticeCard } from "./PracticeCard";
import { WordItem } from "./WordItem";

const FILTERS: Array<{ value: WordStatus; label: string }> = [
  { value: "pending", label: "Pendientes" },
  { value: "review", label: "Repasar" },
  { value: "learned", label: "Aprendidas" },
];

export function EnglishScreen() {
  const date = todayKey();
  const toast = useToast();
  const { data: settings } = useSettings();
  const minutes = useEnglishMinutes(date) ?? 0;
  const goal = settings?.goals.englishMinutes ?? 60;
  const logEnglish = useLogEnglish();
  const { data: words = [] } = useWords();
  const { add, save, remove, restore } = useWordMutations();

  const [category, setCategory] = useState<ActivityCategory>("speaking");
  const [openActivity, setOpenActivity] = useState<string | null>(null);
  const [filter, setFilter] = useState<WordStatus>("pending");
  const [openWord, setOpenWord] = useState<string | null>(null);
  // La lista se congela al empezar: marcar "La sabía" no debe reordenar las tarjetas.
  const [practiceWords, setPracticeWords] = useState<Word[] | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [draft, setDraft] = useState("");

  const counts = { pending: 0, review: 0, learned: 0 } satisfies Record<WordStatus, number>;
  for (const w of words) counts[wordStatus(w)]++;
  const filtered = words.filter((w) => wordStatus(w) === filter);
  const queue = practiceQueue(words);

  const addWord = () => {
    const text = draft.trim();
    if (!text) return;
    add.mutate(text, {
      onSuccess: (created) => {
        setFilter("pending");
        toast.showUndo(`«${created.word}» va a Pendientes`, () => remove.mutate(created.id));
      },
    });
    setDraft("");
    setSheetOpen(false);
  };

  return (
    <div className="flex flex-col gap-2 pb-44">
      <PageHeader eyebrow={`Hoy: ${Math.min(minutes, goal)} de ${goal} min`} title="Inglés" />
      <ProgressBar value={minutes} max={goal} tone="accent" label="Minutos de inglés de hoy" className="h-2" />

      <ChipGroup label="Tipo de práctica" className="mt-3" value={category} onChange={(c) => { setCategory(c); setOpenActivity(null); }} options={CATEGORIES} />
      <div className="flex flex-col gap-2">
        {ACTIVITIES.filter((a) => a.category === category).map((activity) => (
          <Disclosure
            key={activity.key}
            open={openActivity === activity.key}
            onToggle={() => setOpenActivity((k) => (k === activity.key ? null : activity.key))}
            header={
              <span className="flex items-center justify-between gap-2.5">
                <span className="text-[15px] font-semibold">{activity.title}</span>
                <span className="whitespace-nowrap text-[13px] font-medium text-muted">{activity.minutes} min</span>
              </span>
            }
          >
            <div className="flex flex-col gap-2">
              <p className="text-sm">{activity.how}</p>
              <p className="rounded-xl bg-accent-soft px-2.5 py-2 text-[13px] text-accent-ink">Para qué: {activity.why}</p>
              <Button
                variant="success"
                className="self-start"
                onClick={() =>
                  logEnglish.mutate(
                    { date, activityKey: activity.key, minutes: activity.minutes },
                    { onSuccess: () => toast.show({ message: `+${activity.minutes} min de inglés` }) },
                  )
                }
              >
                Lo hice
              </Button>
            </div>
          </Disclosure>
        ))}
      </div>

      <section className="mt-5 flex flex-col gap-2.5" aria-labelledby="words-title">
        <div className="flex items-center justify-between gap-2.5">
          <h2 id="words-title" className="font-display text-[22px] font-bold">
            Mis palabras
          </h2>
          <Button variant="accent" disabled={queue.length === 0} onClick={() => setPracticeWords(queue)}>
            Practicar ({queue.length})
          </Button>
        </div>
        {practiceWords && (
          <PracticeCard
            queue={practiceWords}
            onKnew={(w) => save.mutate({ ...w, learned: true })}
            onClose={() => setPracticeWords(null)}
          />
        )}
        <ChipGroup
          label="Filtrar palabras"
          value={filter}
          onChange={(f) => { setFilter(f); setOpenWord(null); }}
          options={FILTERS.map((f) => ({ value: f.value, label: `${f.label} ${counts[f.value]}` }))}
        />
        {filtered.length === 0 ? (
          <p className="px-0.5 py-2 text-sm text-muted">
            {filter === "pending" ? "Nada pendiente. Anotá palabras nuevas con el +." : "No hay palabras acá."}
          </p>
        ) : (
          filtered.map((w) => (
            <WordItem
              key={w.id}
              word={w}
              open={openWord === w.id}
              onToggle={() => setOpenWord((id) => (id === w.id ? null : w.id))}
              onSave={(next) => save.mutate(next)}
              onDiscard={() => {
                remove.mutate(w.id);
                setOpenWord(null);
                toast.showUndo(`«${w.word}» descartada`, () => restore.mutate(w.id));
              }}
            />
          ))
        )}
      </section>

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
          <p className="text-[13px] text-muted">Va a Pendientes. La traducís cuando tengas un rato.</p>
          <Button type="submit" variant="primary" size="lg">
            Anotar
          </Button>
        </form>
      </Sheet>
    </div>
  );
}
