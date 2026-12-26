"use client";

import { useState } from "react";
import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { Icon, type IconName } from "@/shared/ui";
import type { LearningSnapshot } from "../data/learning.repository";
import { sortItems, topicsIn, type Project, type Topic, type TopicItem } from "../domain/learning";
import { IdeaList } from "./IdeaList";
import { ConceptPickRow, FolderRow, PickRow, type StudyPicker } from "./StudyRows";

type Tab = "projects" | "topics";

/**
 * Buscar mirando: Proyectos o Temas. Arrancan cerrados, para no llenar la ventana;
 * adentro, cada proyecto muestra sus ideas y cada tema sus conceptos.
 */
export function StudyBrowser({ data, picker }: { data: LearningSnapshot; picker: StudyPicker }) {
  const [tab, setTab] = useState<Tab | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const folder = (id: string) => ({ open: open === id, onToggle: () => setOpen(open === id ? null : id) });
  const tabs: Array<{ value: Tab; label: string; icon: IconName; empty: boolean }> = [
    { value: "projects", label: t("Projects"), icon: "folder", empty: data.projects.length === 0 },
    { value: "topics", label: t("Topics"), icon: "learn", empty: data.topics.length === 0 },
  ];
  const shown = tabs.filter((t) => !t.empty);
  if (shown.length === 0) return null;

  const uncategorized = topicsIn(data.topics, null);
  const groups = [
    ...data.categories.map((c) => ({ id: c.id, name: c.name, topics: topicsIn(data.topics, c.id) })),
    { id: "none", name: data.categories.length > 0 ? t("No category") : "", topics: uncategorized },
  ].filter((g) => g.topics.length > 0);

  return (
    <section aria-label={t("Find what you did")} className="flex flex-col gap-2">
      <div className="grid grid-cols-2 gap-2">
        {shown.map((t) => (
          <button
            key={t.value}
            type="button"
            aria-expanded={tab === t.value}
            onClick={() => {
              setTab(tab === t.value ? null : t.value);
              setOpen(null);
            }}
            className={cn(
              "flex min-h-14 cursor-pointer items-center justify-center gap-2 rounded-2xl text-[15px] font-semibold transition-[background-color,transform] active:scale-95",
              tab === t.value ? "bg-learn text-bg" : "bg-bg text-ink",
              shown.length === 1 && "col-span-2",
            )}
          >
            <Icon name={t.icon} size={20} />
            {t.label}
          </button>
        ))}
      </div>

      {tab === "projects" && (
        <ul className="flex animate-[fade-in_160ms_ease-out] flex-col divide-y divide-line-soft">
          {data.projects.map((p) => (
            <FolderRow key={p.id} title={p.name} picked={p.tasks.filter((t) => t.doneOn === picker.date).length + (picker.isPicked(p.id) ? 1 : 0)} {...folder(p.id)}>
              <ProjectIdeas project={p} picker={picker} />
            </FolderRow>
          ))}
        </ul>
      )}
      {tab === "topics" && (
        <div className="flex animate-[fade-in_160ms_ease-out] flex-col gap-3">
          {groups.map((g) => (
            <div key={g.id} className="flex flex-col">
              {g.name && <h3 className="px-1 text-sm font-semibold text-muted">{g.name}</h3>}
              <ul className="flex flex-col divide-y divide-line-soft">
                {g.topics.map((t) => {
                  const items = sortItems(data.items.filter((i) => i.topicId === t.id));
                  return (
                    <FolderRow key={t.id} title={t.name} picked={items.filter((i) => picker.isPicked(i.id)).length} {...folder(t.id)}>
                      <TopicConcepts topic={t} items={items} picker={picker} />
                    </FolderRow>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function ProjectIdeas({ project, picker }: { project: Project; picker: StudyPicker }) {
  const [text, setText] = useState("");
  return (
    <>
      <IdeaList project={project} date={picker.date} className="gap-1.5">
        {(task, drag) => <PickRow title={task.text} picked={task.done} onToggle={() => picker.toggleIdea(project.id, task)} drag={drag} />}
      </IdeaList>
      <ul>
        <PickRow title={t("I worked on it")} hint={t("Without choosing an idea")} picked={picker.isPicked(project.id)} onToggle={() => picker.toggleProject(project.id)} />
      </ul>
      <form
        className="flex items-center rounded-2xl border-2 border-dashed border-line pr-1 pl-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          picker.addDoneIdea(project.id, text.trim());
          setText("");
        }}
      >
        <input
          aria-label={t("Something else you did in {name}", { name: project.name })}
          placeholder={t("Something else you did")}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="h-12 min-w-0 flex-1 bg-transparent text-[15px] placeholder:text-muted focus:outline-none"
        />
        <button
          type="submit"
          aria-label={t("Add to {name}", { name: project.name })}
          disabled={!text.trim()}
          className="flex size-11 flex-none cursor-pointer items-center justify-center text-learn disabled:cursor-default disabled:text-muted"
        >
          <Icon name="plus" size={20} strokeWidth={2.5} />
        </button>
      </form>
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
