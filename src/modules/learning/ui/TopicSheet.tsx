"use client";

import { useState } from "react";
import { plural, t } from "@/shared/i18n";
import { whenSaved } from "@/shared/query/when-saved";
import { AddField, Sheet, useToast } from "@/shared/ui";
import { useLearningActions } from "../application/use-learning";
import { moveTopic, sortItems, type ItemStatus, type Topic, type TopicCategory, type TopicItem } from "../domain/learning";
import { conceptsAsText, type ListLine } from "../domain/text-list";
import { StatusMark } from "./StatusDot";
import { ConceptList } from "./ConceptList";
import { InlineText } from "./InlineText";
import { ListTools, pastedList } from "./ListTools";
import { OptionsSheet } from "./OptionsSheet";
import { ToolButton } from "./ToolButton";
import { useRemovals } from "./use-removals";

const LEGEND: Array<{ status: ItemStatus; label: string }> = [
  { status: 0, label: t("To learn") },
  { status: 1, label: t("In progress") },
  { status: 2, label: t("Learned") },
];

/** Un tema abierto: cambiarle el nombre, moverlo o borrarlo, sus conceptos (tocar el círculo cambia el estado) y las notas. */
export function TopicSheet({
  topic,
  topics,
  categories,
  items,
  onClose,
}: { topic: Topic | null; onClose: () => void } & Pick<TopicContentProps, "topics" | "categories" | "items">) {
  return (
    <Sheet open={topic !== null} onClose={onClose} title={topic?.name ?? ""} focusField={false}>
      {topic && <TopicContent key={topic.id} topic={topic} topics={topics} categories={categories} items={sortItems(items.filter((i) => i.topicId === topic.id))} />}
    </Sheet>
  );
}

interface TopicContentProps {
  topic: Topic;
  topics: Topic[];
  categories: TopicCategory[];
  items: TopicItem[];
}

function TopicContent({ topic, topics, categories, items }: TopicContentProps) {
  const actions = useLearningActions();
  const [pasting, setPasting] = useState<string | null>(null);
  const toast = useToast();
  const addLines = (lines: ListLine[]) =>
    whenSaved(actions.addItems.mutateAsync({ topicId: topic.id, lines }), (added) =>
      toast.showUndo(plural(added.length, "{count} concept added", "{count} concepts added"), () => added.forEach((item) => actions.deleteItem.mutate(item.id))),
    );
  return (
    <div className="flex flex-col gap-4">
      <TopicTools topic={topic} topics={topics} categories={categories} concepts={items.length} />
      {items.length > 0 && (
        <>
          <ul aria-label={t("Statuses")} className="flex flex-wrap gap-x-4 gap-y-1">
            {LEGEND.map(({ status, label }) => (
              <li key={status} className="flex items-center gap-1.5 text-[13px] text-muted">
                <StatusMark status={status} small />
                {label}
              </li>
            ))}
          </ul>
          <div className="-mx-1.5 flex flex-col">
            <ConceptList items={items} />
          </div>
        </>
      )}
      <AddField
        tone="learn"
        label={t("New concept")}
        addLabel={t("Add concept")}
        placeholder={t("New concept")}
        onAdd={(title) => actions.addItem.mutate({ topicId: topic.id, title })}
        onPaste={(e) => setPasting(pastedList(e))}
        keep={`concept:${topic.id}`}
      />
      <div className="-mt-2">
        <ListTools
          name={topic.name}
          text={conceptsAsText(items)}
          existing={items.map((item) => item.title)}
          onAdd={addLines}
          placeholder={"Volumes\nNetworks\nDocker Compose"}
          pasting={pasting}
          onPasting={setPasting}
        />
      </div>
      <textarea
        aria-label={t("Notes on {name}", { name: topic.name })}
        rows={topic.notes ? 5 : 2}
        defaultValue={topic.notes}
        placeholder={t("Notes")}
        onBlur={(e) => e.target.value !== topic.notes && actions.saveTopic.mutate({ ...topic, notes: e.target.value })}
        className="resize-y rounded-xl bg-bg px-3.5 py-3 text-[15px]"
      />
    </div>
  );
}

/** Lo que se le hace al tema entero. */
function TopicTools({ topic, topics, categories, concepts }: { topic: Topic; topics: Topic[]; categories: TopicCategory[]; concepts: number }) {
  const actions = useLearningActions();
  const { removeTopic } = useRemovals();
  const [renaming, setRenaming] = useState(false);
  const [moving, setMoving] = useState(false);
  const others = [...categories.map(({ id, name }) => ({ id, name })), { id: null, name: t("No category") }].filter((c) => c.id !== topic.categoryId);
  if (renaming)
    return (
      <InlineText
        value={topic.name}
        label={t("Topic name")}
        startEditing
        onEditingChange={(editing) => !editing && setRenaming(false)}
        onSave={(name) => actions.saveTopic.mutate({ ...topic, name })}
      />
    );
  return (
    <div className="-mx-3 -mt-2 flex flex-wrap">
      <ToolButton icon="edit" label={t("Rename")} onClick={() => setRenaming(true)} />
      {others.length > 0 && <ToolButton icon="folder" label={t("Move")} onClick={() => setMoving(true)} />}
      <ToolButton icon="trash" label={t("Delete")} danger onClick={() => void removeTopic(topic, concepts)} />
      <OptionsSheet
        title={t("Move “{name}” to…", { name: topic.name })}
        open={moving}
        onClose={() => setMoving(false)}
        options={others.map((c) => ({ label: c.name, onSelect: () => actions.saveTopics.mutate(moveTopic(topics, topic.id, c.id, Number.MAX_SAFE_INTEGER)) }))}
      />
    </div>
  );
}
