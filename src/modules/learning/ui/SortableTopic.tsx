import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useState } from "react";
import { cn } from "@/shared/lib/cn";
import { Icon, ProgressBar, Sheet, useConfirm, useToast } from "@/shared/ui";
import { useLearningActions } from "../application/use-learning";
import { moveTopic, topicProgress, type Topic, type TopicCategory, type TopicItem } from "../domain/learning";
import { AddInline } from "./AddInline";
import { ConceptList } from "./ConceptList";
import { DragHandle } from "./DragHandle";
import { InlineText } from "./InlineText";
import { OptionsSheet } from "./OptionsSheet";
import { TOPIC } from "./topics-board";

interface SortableTopicProps {
  topic: Topic;
  allTopics: Topic[];
  items: TopicItem[];
  categories: TopicCategory[];
  open: boolean;
  onToggle: () => void;
}

/** Un tema: manija para arrastrar, nombre con su avance, y al abrirlo sus conceptos. */
export function SortableTopic({ topic, allTopics, items, categories, open, onToggle }: SortableTopicProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: `${TOPIC}${topic.id}` });
  const actions = useLearningActions();
  const confirm = useConfirm();
  const toast = useToast();
  const [menuOpen, setMenuOpen] = useState(false);
  const [moving, setMoving] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const { learned, total } = topicProgress(items);

  const deleteTopic = async () => {
    const ok = await confirm({
      title: `Delete “${topic.name}”?`,
      message: total > 0 ? `Its ${total} ${total === 1 ? "concept" : "concepts"} will be deleted too.` : "It has no concepts.",
      confirmLabel: "Delete",
    });
    if (!ok) return;
    actions.deleteTopic.mutate(topic.id);
    toast.showUndo(`“${topic.name}” deleted`, () => actions.restore.mutate({ kind: "topic", id: topic.id }));
  };

  const saveMove = (categoryId: string | null) => {
    // Al final de la categoría elegida.
    const changed = moveTopic(allTopics, topic.id, categoryId, Number.MAX_SAFE_INTEGER);
    if (changed.length) actions.saveTopics.mutate(changed);
  };

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn("rounded-xl border border-line-soft bg-bg", isDragging && "relative z-10 shadow-lg")}
    >
      <div className="flex items-center">
        <DragHandle attach={setActivatorNodeRef} props={{ ...attributes, ...listeners }} label={`Move ${topic.name}`} className="size-11 rounded-none" />
        {renaming ? (
          <InlineText
            value={topic.name}
            label="Topic name"
            startEditing
            onEditingChange={(e) => !e && setRenaming(false)}
            onSave={(name) => actions.saveTopic.mutate({ ...topic, name })}
          />
        ) : (
          <button type="button" aria-expanded={open} onClick={onToggle} className="flex min-h-13 min-w-0 flex-1 cursor-pointer flex-col justify-center gap-1.5 py-2 text-left">
            <span className="flex items-baseline justify-between gap-2">
              <span className="truncate text-[15px] font-semibold">{topic.name}</span>
              <span className="flex-none text-[13px] text-muted tabular-nums">
                {learned}/{total}
              </span>
            </span>
            <ProgressBar value={learned} max={total} label={`Progress in ${topic.name}`} className="h-1.5" />
          </button>
        )}
        <button
          type="button"
          aria-label={`Options for ${topic.name}`}
          onClick={() => setMenuOpen(true)}
          className="flex size-11 flex-none cursor-pointer items-center justify-center text-muted"
        >
          <Icon name="more" size={18} />
        </button>
      </div>

      {open && (
        <div className="flex flex-col pr-1 pb-2 pl-1">
          {items.length === 0 && <p className="px-2 py-1 text-[13px] text-muted">No concepts yet.</p>}
          <ConceptList items={items} />
          <div className="pl-2">
            <AddInline label="Add concept" placeholder="e.g. volumes, hooks, indexes" onAdd={(title) => actions.addItem.mutate({ topicId: topic.id, title })} />
          </div>
        </div>
      )}

      <OptionsSheet
        title={topic.name}
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        options={[
          { label: "Rename", onSelect: () => setRenaming(true) },
          { label: "Move to another category", hint: "You can also drag it from ⋮⋮.", onSelect: () => setMoving(true) },
          { label: "My notes", hint: topic.notes ? "You have saved notes." : "What you understood, links, questions.", onSelect: () => setNotesOpen(true) },
          { label: "Delete topic", danger: true, onSelect: () => void deleteTopic() },
        ]}
      />
      <OptionsSheet
        title={`Move “${topic.name}” to…`}
        open={moving}
        onClose={() => setMoving(false)}
        options={[
          ...categories.filter((c) => c.id !== topic.categoryId).map((c) => ({ label: c.name, onSelect: () => saveMove(c.id) })),
          ...(topic.categoryId !== null ? [{ label: "No category", onSelect: () => saveMove(null) }] : []),
        ]}
      />
      <Sheet open={notesOpen} onClose={() => setNotesOpen(false)} title={`Notes on ${topic.name}`}>
        <textarea
          aria-label={`Notes on ${topic.name}`}
          rows={8}
          defaultValue={topic.notes}
          placeholder="What you understood, links, questions"
          onBlur={(e) => e.target.value !== topic.notes && actions.saveTopic.mutate({ ...topic, notes: e.target.value })}
          className="resize-y rounded-xl border border-line bg-surface px-3 py-2.5 text-[15px]"
        />
        <p className="text-[13px] text-muted">Saves automatically when you leave or close.</p>
      </Sheet>
    </li>
  );
}
