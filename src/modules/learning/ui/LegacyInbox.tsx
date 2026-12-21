"use client";

import { useState } from "react";
import { Icon, useToast } from "@/shared/ui";
import { useLearningActions } from "../application/use-learning";
import type { InboxItem, Topic } from "../domain/learning";
import { OptionsSheet } from "./OptionsSheet";

/**
 * La Bandeja ya no existe: si quedaron conceptos ahí, se muestran una vez para pasarlos a un tema
 * (o descartarlos). Cuando no queda ninguno, esto desaparece.
 */
export function LegacyInbox({ inbox, topics }: { inbox: InboxItem[]; topics: Topic[] }) {
  const actions = useLearningActions();
  const toast = useToast();
  const [moving, setMoving] = useState<InboxItem | null>(null);
  if (inbox.length === 0) return null;

  const assign = (item: InboxItem, topic: Topic) => {
    void actions.addItem.mutateAsync({ topicId: topic.id, title: item.title }).then(() => {
      actions.deleteInbox.mutate(item.id);
      toast.show({ message: `«${item.title}» pasó a ${topic.name}` });
    });
  };
  const makeTopic = (item: InboxItem) => {
    void actions.addTopic.mutateAsync({ name: item.title }).then(() => {
      actions.deleteInbox.mutate(item.id);
      toast.show({ message: `Nuevo tema: ${item.title}` });
    });
  };

  return (
    <section className="flex flex-col gap-2 rounded-2xl border-2 border-dashed border-line bg-surface p-3.5" aria-label="Conceptos por ordenar">
      <div className="flex flex-col gap-0.5">
        <h2 className="text-[15px] font-semibold">Para ordenar</h2>
        <p className="text-[13px] text-muted">Quedaron de la bandeja. Pasalos a un tema o descartalos.</p>
      </div>
      <ul className="flex flex-col gap-1.5">
        {inbox.map((item) => (
          <li key={item.id} className="flex min-h-12 items-center gap-1 rounded-xl bg-bg pl-3">
            <span className="min-w-0 flex-1 truncate text-[15px]">{item.title}</span>
            <button type="button" onClick={() => setMoving(item)} className="min-h-11 cursor-pointer rounded-lg px-2.5 text-sm font-semibold text-accent">
              Pasar a…
            </button>
            <button
              type="button"
              aria-label={`Descartar ${item.title}`}
              onClick={() => {
                actions.deleteInbox.mutate(item.id);
                toast.showUndo(`«${item.title}» descartado`, () => actions.restore.mutate({ kind: "inbox", id: item.id }));
              }}
              className="flex size-11 cursor-pointer items-center justify-center text-muted"
            >
              <Icon name="close" size={16} />
            </button>
          </li>
        ))}
      </ul>
      <OptionsSheet
        title={moving ? `Pasar «${moving.title}» a…` : ""}
        open={moving !== null}
        onClose={() => setMoving(null)}
        options={
          moving ? [...topics.map((t) => ({ label: t.name, onSelect: () => assign(moving, t) })), { label: "Que sea un tema nuevo", onSelect: () => makeTopic(moving) }] : []
        }
      />
    </section>
  );
}
