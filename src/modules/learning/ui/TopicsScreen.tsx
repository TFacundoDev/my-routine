"use client";

import { useState } from "react";
import { useIsDesktop } from "@/shared/hooks/use-media-query";
import { t } from "@/shared/i18n";
import { matches } from "@/shared/lib/text";
import { Button, Fab, Icon, Sheet } from "@/shared/ui";
import { useLearning } from "../application/use-learning";
import { LearningCaptureForm } from "./LearningCaptureForm";
import { LegacyInbox } from "./LegacyInbox";
import { ConceptRow } from "./ConceptList";
import { TopicsFolder } from "./TopicsFolder";
import { TopicSheet } from "./TopicSheet";
import { TopicsMap } from "./TopicsMap";

/**
 * Aprendizaje → Temas. Normalmente se ve el mapa, limpio; "Editar" cambia a la lista
 * para ordenar arrastrando, renombrar, mover y borrar.
 */
export function TopicsScreen() {
  const { data } = useLearning();
  const [capture, setCapture] = useState(false);
  const [editing, setEditing] = useState(false);
  const [topicId, setTopicId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const isDesktop = useIsDesktop();

  if (!data) return <p className="pt-10 text-sm text-muted">{t("Loading…")}</p>;
  const { topics, items, inbox, categories } = data;
  const q = query.trim();
  // Por nombre del concepto o de su tema.
  const found = topics
    .map((topic) => {
      const own = items.filter((i) => i.topicId === topic.id);
      return { topic, items: matches(topic.name, q) ? own : own.filter((i) => matches(i.title, q)) };
    })
    .filter((g) => g.items.length > 0 || matches(g.topic.name, q));
  // En la compu, sin elegir ninguna se ve la primera.
  const viewing = categories.find((c) => c.id === category) ?? (isDesktop && category === null ? categories[0] : undefined);
  const empty = topics.length === 0 && categories.length === 0;

  return (
    <div className="flex flex-col gap-4 pt-2 pb-44 lg:pb-28">
      <LegacyInbox inbox={inbox} topics={topics} />

      {!empty && !editing && (
        <div className="flex gap-2">
          <label className="relative block min-w-0 flex-1">
            <span className="sr-only">{t("Search for a topic or concept")}</span>
            <Icon name="search" size={18} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("Search")}
              className="h-12 w-full rounded-xl bg-surface pr-3 pl-10.5 text-base text-ink placeholder:text-muted"
            />
          </label>
          <button
            type="button"
            aria-label={t("Edit topics")}
            title={t("Edit topics")}
            onClick={() => {
              setQuery("");
              setEditing(true);
            }}
            className="flex size-12 flex-none cursor-pointer items-center justify-center rounded-xl bg-surface text-muted hover:text-ink"
          >
            <Icon name="edit" size={20} />
          </button>
        </div>
      )}

      {empty && !editing ? (
        <section className="flex min-h-48 flex-col items-center justify-center gap-4 rounded-3xl bg-surface p-6 text-center">
          <Icon name="learn" size={32} className="text-muted" />
          <p className="font-display text-xl font-bold">{t("What do you want to learn?")}</p>
          <Button variant="primary" size="lg" onClick={() => setCapture(true)}>
            {t("Add a topic")}
          </Button>
        </section>
      ) : editing ? (
        <div className="flex flex-col gap-3 lg:max-w-3xl">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold">{t("Edit topics")}</h2>
            <Button variant="primary" onClick={() => setEditing(false)}>
              {t("Done")}
            </Button>
          </div>
          <TopicsFolder topics={topics} items={items} categories={categories} />
        </div>
      ) : !q ? (
        <TopicsMap topics={topics} items={items} categories={categories} open={category} onOpenCategory={setCategory} onOpen={(topic) => setTopicId(topic.id)} />
      ) : found.length === 0 ? (
        <p className="px-1 py-3 text-sm text-muted">{t("Nothing matches “{text}”.", { text: q })}</p>
      ) : (
        found.map(({ topic, items: shown }) => (
          <section key={topic.id} aria-label={topic.name} className="flex flex-col rounded-2xl bg-surface p-2">
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => setTopicId(topic.id)}
              className="flex min-h-11 cursor-pointer items-center justify-between gap-2 px-2 text-left text-[15px] font-bold"
            >
              {topic.name}
              <Icon name="chevronRight" size={18} className="text-muted" />
            </button>
            {shown.map((item) => (
              <ConceptRow key={item.id} item={item} />
            ))}
          </section>
        ))
      )}

      {!editing && <Fab tone="learn" label={t("Add a topic or concept")} onClick={() => setCapture(true)} />}
      <Sheet open={capture} onClose={() => setCapture(false)} title={t("Add something to learn")}>
        {capture && <LearningCaptureForm defaultTarget={topics.length > 0 ? "concept" : "topic"} defaultCategoryId={viewing?.id ?? null} onDone={() => setCapture(false)} />}
      </Sheet>
      <TopicSheet topic={topics.find((t) => t.id === topicId) ?? null} items={items} onClose={() => setTopicId(null)} />
    </div>
  );
}
