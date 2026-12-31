"use client";

import { useState, type ReactNode } from "react";
import { useKeptText } from "@/shared/hooks/use-kept-text";
import { plural, t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { AddField, Icon, type IconName } from "@/shared/ui";
import type { LearningSnapshot } from "../data/learning.repository";
import { openIdeas, recentPlaces, sortItems, topicsIn, type Project, type StudyLog, type Topic, type TopicItem } from "../domain/learning";
import { IdeaList } from "./IdeaList";
import { ConceptPickRow, FolderRow, PickRow, type StudyPicker } from "./StudyRows";

type Tab = "projects" | "topics";
/** Lo que se está mirando: una de las dos listas, o un proyecto o tema abierto desde "Seguir con". */
type View = { tab: Tab } | { place: string } | null;

interface StudyBrowserProps {
  data: LearningSnapshot;
  logs: StudyLog[];
  picker: StudyPicker;
}

/**
 * Buscar mirando. Arriba, lo último en lo que estuviste, para seguir de un toque. Abajo, Proyectos o Temas:
 * todo arranca cerrado y se abre de a uno (categoría → tema → conceptos), para no llenar la ventana.
 */
export function StudyBrowser({ data, logs, picker }: StudyBrowserProps) {
  const [view, setView] = useState<View>(null);
  const [category, setCategory] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [lastOpened, setLastOpened] = useKeptText("study-place");
  // Se decide al abrir la ventana: si cambiara al marcar algo, los botones se moverían bajo el dedo.
  const [recent] = useState(() => recentPlaces(logs, data, lastOpened));

  const openPlace = (id: string) => {
    setOpen(open === id ? null : id);
    if (open !== id) setLastOpened(id);
  };
  const conceptsOf = (topic: Topic) => sortItems(data.items.filter((i) => i.topicId === topic.id));
  const pickedIn = (topic: Topic) => conceptsOf(topic).filter((i) => picker.isPicked(i.id)).length;
  const pickedOn = (p: Project) => p.tasks.filter((task) => task.doneOn === picker.date).length + (picker.isPicked(p.id) ? 1 : 0);

  const places = recent.flatMap((id): Array<{ id: string; name: string; icon: IconName; content: ReactNode }> => {
    const project = data.projects.find((p) => p.id === id);
    if (project) return [{ id, name: project.name, icon: "folder", content: <ProjectIdeas project={project} picker={picker} /> }];
    const topic = data.topics.find((x) => x.id === id);
    return topic ? [{ id, name: topic.name, icon: "learn", content: <TopicConcepts topic={topic} items={conceptsOf(topic)} picker={picker} /> }] : [];
  });
  const place = view && "place" in view ? places.find((p) => p.id === view.place) : undefined;
  const tab = view && "tab" in view ? view.tab : null;

  const tabs: Array<{ value: Tab; label: string; icon: IconName; empty: boolean }> = [
    { value: "projects", label: t("Projects"), icon: "folder", empty: data.projects.length === 0 },
    { value: "topics", label: t("Topics"), icon: "learn", empty: data.topics.length === 0 },
  ];
  const shown = tabs.filter((x) => !x.empty);
  if (shown.length === 0) return null;

  const groups = [
    ...data.categories.map((c) => ({ id: c.id, name: c.name, topics: topicsIn(data.topics, c.id) })),
    { id: "none", name: t("No category"), topics: topicsIn(data.topics, null) },
  ].filter((g) => g.topics.length > 0);
  const topicRows = (topics: Topic[]) => (
    <ul className="flex flex-col divide-y divide-line-soft">
      {topics.map((topic) => (
        <FolderRow key={topic.id} title={topic.name} picked={pickedIn(topic)} open={open === topic.id} onToggle={() => openPlace(topic.id)}>
          <TopicConcepts topic={topic} items={conceptsOf(topic)} picker={picker} />
        </FolderRow>
      ))}
    </ul>
  );

  return (
    <section aria-label={t("Find what you did")} className="flex flex-col gap-4">
      {places.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="px-1 text-sm font-semibold text-muted">{t("Pick up where you left off")}</h3>
          <div className="flex flex-wrap gap-2">
            {places.map(({ id, name, icon }) => (
              <button
                key={id}
                type="button"
                aria-expanded={place?.id === id}
                onClick={() => {
                  setView(place?.id === id ? null : { place: id });
                  setLastOpened(id);
                }}
                className={cn(
                  "flex min-h-11 max-w-full cursor-pointer items-center gap-2 rounded-full px-4 text-[15px] font-semibold transition-[background-color,transform] active:scale-95",
                  place?.id === id ? "bg-learn text-bg" : "bg-learn-soft text-learn-ink",
                )}
              >
                <Icon name={icon} size={18} className="flex-none" />
                <span className="truncate">{name}</span>
              </button>
            ))}
          </div>
          {place && (
            <div key={place.id} className="flex animate-[fade-in_160ms_ease-out] flex-col gap-1.5">
              {place.content}
            </div>
          )}
        </div>
      )}

      <div className="flex flex-col gap-2">
        <div className="grid grid-cols-2 gap-2">
          {shown.map((x) => (
            <button
              key={x.value}
              type="button"
              aria-expanded={tab === x.value}
              onClick={() => {
                setView(tab === x.value ? null : { tab: x.value });
                setOpen(null);
                setCategory(null);
              }}
              className={cn(
                "flex min-h-14 cursor-pointer items-center justify-center gap-2 rounded-2xl text-[15px] font-semibold transition-[background-color,transform] active:scale-95",
                tab === x.value ? "bg-learn text-bg" : "bg-bg text-ink",
                shown.length === 1 && "col-span-2",
              )}
            >
              <Icon name={x.icon} size={20} />
              {x.label}
            </button>
          ))}
        </div>

        {tab === "projects" && (
          <ul className="flex animate-[fade-in_160ms_ease-out] flex-col divide-y divide-line-soft">
            {data.projects.map((p) => (
              <FolderRow key={p.id} title={p.name} picked={pickedOn(p)} open={open === p.id} onToggle={() => openPlace(p.id)}>
                <ProjectIdeas project={p} picker={picker} />
              </FolderRow>
            ))}
          </ul>
        )}
        {tab === "topics" &&
          (groups.length === 1 ? (
            // Con una sola no hay nada que elegir: van directo los temas.
            topicRows(groups[0]?.topics ?? [])
          ) : (
            <ul className="flex animate-[fade-in_160ms_ease-out] flex-col divide-y divide-line-soft">
              {groups.map((g) => (
                <FolderRow
                  key={g.id}
                  title={g.name}
                  hint={plural(g.topics.length, "{count} topic", "{count} topics")}
                  picked={g.topics.reduce((sum, topic) => sum + pickedIn(topic), 0)}
                  open={category === g.id}
                  onToggle={() => {
                    setCategory(category === g.id ? null : g.id);
                    setOpen(null);
                  }}
                >
                  <div className="ml-1 border-l-2 border-learn-soft pl-3">{topicRows(g.topics)}</div>
                </FolderRow>
              ))}
            </ul>
          ))}
      </div>
    </section>
  );
}

function ProjectIdeas({ project, picker }: { project: Project; picker: StudyPicker }) {
  return (
    <>
      <IdeaList projectId={project.id} ideas={openIdeas(project, picker.date)}>
        {(task, drag) => <PickRow title={task.text} picked={task.done} onToggle={() => picker.toggleIdea(project.id, task)} drag={drag} />}
      </IdeaList>
      <ul>
        <PickRow title={t("I worked on it")} hint={t("Without choosing an idea")} picked={picker.isPicked(project.id)} onToggle={() => picker.toggleProject(project.id)} />
      </ul>
      <AddField
        tone="learn"
        label={t("Something else you did in {name}", { name: project.name })}
        addLabel={t("Add to {name}", { name: project.name })}
        placeholder={t("Something else you did")}
        onAdd={(text) => picker.addDoneIdea(project.id, text)}
        keep={`did:${project.id}`}
      />
    </>
  );
}

function TopicConcepts({ topic, items, picker }: { topic: Topic; items: TopicItem[]; picker: StudyPicker }) {
  if (items.length === 0) return <p className="px-1 text-sm text-muted">{t("{name} has no concepts yet.", { name: topic.name })}</p>;
  return (
    <ul className="flex flex-col gap-1.5">
      {items.map((item) => (
        <ConceptPickRow key={item.id} item={item} {...picker.concept(item)} />
      ))}
    </ul>
  );
}
