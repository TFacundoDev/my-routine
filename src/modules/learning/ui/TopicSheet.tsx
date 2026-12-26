"use client";

import { useState } from "react";
import { t } from "@/shared/i18n";
import { Button, Icon, Sheet } from "@/shared/ui";
import { useLearningActions } from "../application/use-learning";
import { sortItems, type ItemStatus, type Topic, type TopicItem } from "../domain/learning";
import { StatusMark } from "./StatusDot";
import { ConceptRow } from "./ConceptList";

const LEGEND: Array<{ status: ItemStatus; label: string }> = [
  { status: 0, label: t("To learn") },
  { status: 1, label: t("In progress") },
  { status: 2, label: t("Learned") },
];

/** Un tema abierto: sus conceptos (tocar el círculo cambia el estado), agregar otro y las notas. */
export function TopicSheet({ topic, items, onClose }: { topic: Topic | null; items: TopicItem[]; onClose: () => void }) {
  return (
    <Sheet open={topic !== null} onClose={onClose} title={topic?.name ?? ""} focusField={false}>
      {topic && <TopicContent key={topic.id} topic={topic} items={sortItems(items.filter((i) => i.topicId === topic.id))} />}
    </Sheet>
  );
}

function TopicContent({ topic, items }: { topic: Topic; items: TopicItem[] }) {
  const actions = useLearningActions();
  const [text, setText] = useState("");
  return (
    <div className="flex flex-col gap-4">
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
            {items.map((item) => (
              <ConceptRow key={item.id} item={item} />
            ))}
          </div>
        </>
      )}
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          actions.addItem.mutate({ topicId: topic.id, title: text.trim() });
          setText("");
        }}
      >
        <input
          aria-label={t("New concept")}
          placeholder={t("New concept")}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="h-12 min-w-0 flex-1 rounded-xl border border-line bg-surface px-3.5 text-base"
        />
        <Button type="submit" variant="primary" aria-label={t("Add concept")} className="size-12 flex-none px-0" disabled={!text.trim()}>
          <Icon name="plus" size={20} strokeWidth={2.5} />
        </Button>
      </form>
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
