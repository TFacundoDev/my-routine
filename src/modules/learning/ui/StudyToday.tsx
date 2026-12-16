"use client";

import Link from "next/link";
import { useState } from "react";
import { cn } from "@/shared/lib/cn";
import { ChipGroup, Icon } from "@/shared/ui";
import { useLearning, useStudyDay, useToggleStudy } from "../application/use-learning";
import { STATUS_LABELS, type StudyLog } from "../domain/learning";

type Target = StudyLog["target"];

const TARGETS: Array<{ value: Target; label: string }> = [
  { value: "item", label: "Estudié un tema" },
  { value: "project", label: "Avancé un proyecto" },
];

/**
 * Elegir qué hiciste hoy en el bloque de aprendizaje: un concepto de un tema o un proyecto.
 * Lo elegido vale solo para ese día; los temas y proyectos no cambian.
 */
export function StudyToday({ date }: { date: string }) {
  const { data } = useLearning();
  const day = useStudyDay(date);
  const toggle = useToggleStudy(date);
  const [target, setTarget] = useState<Target>("item");
  const [topicId, setTopicId] = useState<string | null>(null);
  if (!data || !day) return null;

  const logged = new Set(day.entries.map((e) => `${e.log.target}:${e.log.refId}`));
  const isLogged = (t: Target, id: string) => logged.has(`${t}:${id}`);
  const currentTopic = data.topics.find((t) => t.id === topicId) ?? data.topics[0] ?? null;
  const concepts = currentTopic ? data.items.filter((i) => i.topicId === currentTopic.id) : [];

  return (
    <div className="flex flex-col gap-3">
      <section className="flex flex-col gap-2">
        <h3 className="text-[15px] font-semibold">Lo que hiciste hoy</h3>
        {day.entries.length === 0 ? (
          <p className="text-sm text-muted">Todavía no anotaste nada. Elegí abajo qué estudiaste o qué proyecto avanzaste.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-line-soft rounded-xl bg-bg">
            {day.entries.map((e) => (
              <li key={e.log.id} className="flex items-center gap-2 py-1 pr-1 pl-3">
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm font-semibold">{e.title}</span>
                  <span className="text-xs text-muted">{e.context}</span>
                </span>
                <button
                  type="button"
                  aria-label={`Quitar ${e.title} de hoy`}
                  onClick={() => toggle.mutate({ target: e.log.target, refId: e.log.refId })}
                  className="flex size-11 flex-none cursor-pointer items-center justify-center text-muted"
                >
                  <Icon name="close" size={16} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <ChipGroup label="Qué hiciste" value={target} onChange={setTarget} options={TARGETS} columns={2} />

      {target === "item" ? (
        data.topics.length === 0 ? (
          <EmptyHint text="Todavía no tenés temas." />
        ) : (
          <>
            {data.topics.length > 1 && (
              <ChipGroup
                label="Tema"
                value={currentTopic?.id ?? ""}
                onChange={setTopicId}
                options={data.topics.map((t) => ({ value: t.id, label: t.name }))}
                columns={2}
              />
            )}
            {concepts.length === 0 ? (
              <EmptyHint text={`El tema ${currentTopic?.name ?? ""} no tiene conceptos.`} />
            ) : (
              <PickList
                options={concepts.map((c) => ({ id: c.id, title: c.title, hint: STATUS_LABELS[c.status] }))}
                isPicked={(id) => isLogged("item", id)}
                onPick={(id) => toggle.mutate({ target: "item", refId: id })}
              />
            )}
          </>
        )
      ) : data.projects.length === 0 ? (
        <EmptyHint text="Todavía no tenés proyectos." />
      ) : (
        <PickList
          options={data.projects.map((p) => ({ id: p.id, title: p.name, hint: null }))}
          isPicked={(id) => isLogged("project", id)}
          onPick={(id) => toggle.mutate({ target: "project", refId: id })}
        />
      )}
    </div>
  );
}

function PickList({
  options,
  isPicked,
  onPick,
}: {
  options: Array<{ id: string; title: string; hint: string | null }>;
  isPicked: (id: string) => boolean;
  onPick: (id: string) => void;
}) {
  return (
    <ul className="flex max-h-72 flex-col gap-1.5 overflow-y-auto">
      {options.map((o) => {
        const picked = isPicked(o.id);
        return (
          <li key={o.id}>
            <button
              type="button"
              aria-pressed={picked}
              onClick={() => onPick(o.id)}
              className={cn(
                "flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-xl border px-3 py-2 text-left",
                picked ? "border-ok bg-ok-soft" : "border-line bg-surface",
              )}
            >
              <span className={cn("flex size-6 flex-none items-center justify-center rounded-md border-2", picked ? "border-ok bg-ok text-white" : "border-line")}>
                {picked && <Icon name="check" size={14} strokeWidth={3} />}
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-sm font-medium">{o.title}</span>
                {o.hint && <span className="text-xs text-muted">{o.hint}</span>}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function EmptyHint({ text }: { text: string }) {
  return (
    <p className="text-sm text-muted">
      {text}{" "}
      <Link href="/aprender/programacion" className="font-semibold text-accent">
        Agregalos en Aprender
      </Link>
    </p>
  );
}
