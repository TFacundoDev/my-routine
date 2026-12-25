"use client";

import { useState } from "react";
import { whenSaved } from "@/shared/query/when-saved";
import { Icon, useToast } from "@/shared/ui";
import { useAddDoneIdea, useLearning, useLearningActions, useSeenItems, useStudyDay, useToggleIdea, useToggleStudy } from "../application/use-learning";
import type { StudyBlockRef } from "../data/learning.repository";
import { searchStudy, type LearningNote, type StudyMatch } from "../domain/learning";
import { OptionsSheet } from "./OptionsSheet";
import { StudyBrowser } from "./StudyBrowser";
import { ConceptPickRow, PickRow, type StudyPicker } from "./StudyRows";

/** Cuántos resultados se muestran al buscar. */
const MAX_RESULTS = 20;

/**
 * Lo que hiciste hoy en el bloque de aprendizaje. Un solo campo sirve para buscar (ideas, proyectos y conceptos)
 * y para anotar algo libre; abajo se puede buscar mirando los proyectos o los temas. Se marcan todas las que quieras.
 */
export function StudyToday({ date, block }: { date: string; block?: StudyBlockRef }) {
  const { data } = useLearning();
  const day = useStudyDay(date, block);
  const seen = useSeenItems(date);
  const toggle = useToggleStudy(date, block);
  const toggleIdea = useToggleIdea(date, block);
  const addDoneIdea = useAddDoneIdea(date, block);
  const actions = useLearningActions();
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [saving, setSaving] = useState<LearningNote | null>(null);
  if (!data || !day) return null;

  const logs = day.entries.map((e) => e.log);
  const whole = new Set(logs.filter((l) => !l.taskId).map((l) => l.refId));
  const ideasToday = new Set(logs.flatMap((l) => (l.taskId ? [l.taskId] : [])));
  const picker: StudyPicker = {
    isPicked: (id) => whole.has(id),
    ideasToday,
    countIn: (projectId) => logs.filter((l) => l.refId === projectId).length,
    toggleProject: (projectId) => toggle.mutate({ target: "project", refId: projectId }),
    toggleIdea: (projectId, taskId) => toggleIdea.mutate({ projectId, taskId, done: !ideasToday.has(taskId) }),
    addDoneIdea: (projectId, text) => addDoneIdea.mutate({ projectId, text }),
    concept: (item) => ({
      picked: whole.has(item.id),
      seen: seen?.get(item.id),
      onToggle: () => toggle.mutate({ target: "item", refId: item.id }),
      onLearned: (learned) => actions.saveItem.mutate({ ...item, status: learned ? 2 : 1 }),
    }),
  };

  const text = query.trim();
  const found = searchStudy(text, data, ideasToday);
  const addNote = () => {
    if (!text) return;
    actions.addNote.mutate({ date, text, ...(block ? { blockId: block.id } : {}) });
    setQuery("");
  };
  const removeNote = (note: LearningNote) => {
    actions.deleteNote.mutate(note.id);
    toast.showUndo("Note deleted", () => actions.restore.mutate({ kind: "note", id: note.id }));
  };

  return (
    <div className="flex flex-col gap-4">
      {(day.entries.length > 0 || day.notes.length > 0) && (
        <section aria-label="What you did today" className="rounded-3xl bg-learn p-2 text-bg">
          <ul className="flex flex-col">
            {day.entries.map(({ log, title, context }) => (
              <DoneRow
                key={log.id}
                title={title}
                context={context.replace(/^(Topic|Project) · /, "")}
                onRemove={() => (log.taskId ? picker.toggleIdea(log.refId, log.taskId) : toggle.mutate({ target: log.target, refId: log.refId }))}
              />
            ))}
            {day.notes.map((note) => (
              <DoneRow key={note.id} title={note.text} context="Note" onSave={data.topics.length > 0 ? () => setSaving(note) : undefined} onRemove={() => removeNote(note)} />
            ))}
          </ul>
        </section>
      )}

      <form
        className="relative"
        onSubmit={(e) => {
          e.preventDefault();
          // Con resultados a la vista, Enter no anota: seguramente se estaba buscando.
          if (found.length === 0) addNote();
        }}
      >
        <Icon name="search" size={20} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted" />
        <input
          aria-label="What did you do today?"
          placeholder="What did you do today?"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="h-14 w-full rounded-2xl bg-bg pr-12 pl-12 text-base placeholder:text-muted"
        />
        {query && (
          <button
            type="button"
            aria-label="Clear"
            onClick={() => setQuery("")}
            className="absolute top-1.5 right-1 flex size-11 cursor-pointer items-center justify-center text-muted"
          >
            <Icon name="close" size={16} />
          </button>
        )}
      </form>

      {text ? (
        <div className="flex flex-col gap-1.5">
          <ul aria-label="Results" className="flex flex-col gap-1.5">
            {found.slice(0, MAX_RESULTS).map((match) => (
              <Result key={matchId(match)} match={match} picker={picker} />
            ))}
          </ul>
          <button
            type="button"
            onClick={addNote}
            className="flex min-h-13 cursor-pointer items-center gap-3 rounded-2xl border-2 border-dashed border-learn px-3 text-left text-[15px] font-semibold text-learn transition-transform active:scale-[0.98]"
          >
            <Icon name="plus" size={20} strokeWidth={2.5} className="flex-none" />
            <span className="min-w-0 break-words">Add “{text}”</span>
          </button>
        </div>
      ) : (
        <StudyBrowser data={data} picker={picker} />
      )}

      <OptionsSheet
        title={saving ? `Save “${saving.text}” to…` : ""}
        open={saving !== null}
        onClose={() => setSaving(null)}
        options={
          saving
            ? data.topics.map((t) => ({
                label: t.name,
                hint: "It will be a learned concept in that topic.",
                onSelect: () => whenSaved(actions.noteToConcept.mutateAsync({ note: saving, topicId: t.id }), () => toast.show({ message: `Saved to ${t.name}` })),
              }))
            : []
        }
      />
    </div>
  );
}

const matchId = (match: StudyMatch) => (match.kind === "idea" ? match.task.id : match.kind === "project" ? match.project.id : match.item.id);

function Result({ match, picker }: { match: StudyMatch; picker: StudyPicker }) {
  if (match.kind === "item") return <ConceptPickRow item={match.item} hint={match.topic.name} {...picker.concept(match.item)} />;
  const { project } = match;
  if (match.kind === "project") return <PickRow title={project.name} hint="Project" picked={picker.isPicked(project.id)} onToggle={() => picker.toggleProject(project.id)} />;
  return <PickRow title={match.task.text} hint={project.name} picked={picker.ideasToday.has(match.task.id)} onToggle={() => picker.toggleIdea(project.id, match.task.id)} />;
}

/** Algo ya marcado hoy, sobre el violeta de Aprendizaje. La cruz lo saca. */
function DoneRow({ title, context, onSave, onRemove }: { title: string; context: string; onSave?: (() => void) | undefined; onRemove: () => void }) {
  return (
    <li className="flex items-center gap-3 pl-3">
      <Icon name="check" size={18} strokeWidth={3} className="flex-none" />
      <span className="flex min-w-0 flex-1 flex-col py-2">
        <span className="text-[15px] leading-snug font-bold break-words">{title}</span>
        <span className="text-[13px] font-medium">
          {context}
          {onSave && (
            <>
              {" · "}
              <button type="button" onClick={onSave} className="cursor-pointer font-bold underline underline-offset-4">
                Save to a topic
              </button>
            </>
          )}
        </span>
      </span>
      <button type="button" aria-label={`Remove ${title} from today`} onClick={onRemove} className="flex size-11 flex-none cursor-pointer items-center justify-center">
        <Icon name="close" size={16} />
      </button>
    </li>
  );
}
