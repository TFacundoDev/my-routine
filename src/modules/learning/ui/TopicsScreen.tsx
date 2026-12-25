"use client";

import { useState } from "react";
import { Fab, Icon, Sheet } from "@/shared/ui";
import { useLearning } from "../application/use-learning";
import { LearningCaptureForm } from "./LearningCaptureForm";
import { LegacyInbox } from "./LegacyInbox";
import { ConceptRow, TopicsFolder } from "./TopicsFolder";

/** Aprendizaje → Temas: categorías con sus temas y conceptos, y un buscador para llegar directo a uno. */
export function TopicsScreen() {
  const { data } = useLearning();
  const [capture, setCapture] = useState(false);
  const [query, setQuery] = useState("");

  if (!data) return <p className="pt-10 text-sm text-muted">Cargando…</p>;
  const { topics, items, inbox, categories } = data;
  const learned = items.filter((i) => i.status === 2).length;
  const q = query.trim().toLowerCase();
  // Por nombre del concepto o de su tema.
  const found = topics
    .map((topic) => {
      const own = items.filter((i) => i.topicId === topic.id);
      return { topic, items: topic.name.toLowerCase().includes(q) ? own : own.filter((i) => i.title.toLowerCase().includes(q)) };
    })
    .filter((g) => g.items.length > 0 || g.topic.name.toLowerCase().includes(q));

  return (
    <div className="flex flex-col gap-3 pt-2 pb-44 lg:max-w-3xl lg:pb-28">
      <LegacyInbox inbox={inbox} topics={topics} />

      {items.length > 0 && (
        <>
          <label className="relative block">
            <span className="sr-only">Buscar un tema o concepto</span>
            <Icon name="search" size={18} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar un tema o concepto"
              className="h-12 w-full rounded-xl border border-line bg-surface pr-3 pl-10 text-base text-ink placeholder:text-muted"
            />
          </label>
          {!q && (
            <p className="px-1 text-[13px] text-muted">
              Aprendiste {learned} de {items.length} conceptos.
            </p>
          )}
        </>
      )}

      {!q ? (
        <TopicsFolder topics={topics} items={items} categories={categories} />
      ) : found.length === 0 ? (
        <p className="px-1 py-3 text-sm text-muted">No hay nada con «{query.trim()}».</p>
      ) : (
        found.map(({ topic, items: matches }) => (
          <section key={topic.id} aria-label={topic.name} className="flex flex-col rounded-2xl bg-surface px-3 py-2">
            <h2 className="px-1 py-1.5 text-[15px] font-bold">{topic.name}</h2>
            {matches.length === 0 && <p className="px-1 pb-1.5 text-[13px] text-muted">Todavía no tiene conceptos.</p>}
            {matches.map((item) => (
              <ConceptRow key={item.id} item={item} />
            ))}
          </section>
        ))
      )}

      <Fab label="Anotar un tema o concepto" onClick={() => setCapture(true)} />
      <Sheet open={capture} onClose={() => setCapture(false)} title="Anotar para aprender">
        {capture && <LearningCaptureForm defaultTarget="concept" onDone={() => setCapture(false)} />}
      </Sheet>
    </div>
  );
}
