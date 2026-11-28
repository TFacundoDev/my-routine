"use client";

import { useState } from "react";
import { cn } from "@/shared/lib/cn";
import { Disclosure, Icon } from "@/shared/ui";
import type { InboxItem, Topic } from "../domain/learning";

interface InboxPanelProps {
  inbox: InboxItem[];
  topics: Topic[];
  open: boolean;
  onToggle: () => void;
  onDiscard: (item: InboxItem) => void;
  onAssign: (item: InboxItem, topic: Topic) => void;
  onMakeTopic: (item: InboxItem) => void;
}

/** Bandeja: conceptos anotados al pasar. Se decide después si se aprenden. */
export function InboxPanel({ inbox, topics, open, onToggle, ...actions }: InboxPanelProps) {
  return (
    <Disclosure
      open={open}
      onToggle={onToggle}
      header={
        <span className="flex items-center gap-2.5">
          <Icon name="inbox" className="text-muted" />
          <span className="flex-1 text-base font-semibold">Bandeja</span>
          {inbox.length > 0 && (
            <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-gym px-1.5 text-[13px] font-bold text-white" aria-label={`${inbox.length} sin decidir`}>
              {inbox.length}
            </span>
          )}
        </span>
      }
    >
      <InboxList inbox={inbox} topics={topics} {...actions} />
    </Disclosure>
  );
}

/** Lo anotado en la bandeja, con descartar o mandar a un tema. En la compu va en el panel de la derecha. */
export function InboxList({ inbox, topics, onDiscard, onAssign, onMakeTopic }: Omit<InboxPanelProps, "open" | "onToggle">) {
  const [triage, setTriage] = useState<string | null>(null);

  return (
      <div className="flex flex-col gap-1.5">
        {inbox.length === 0 && <p className="px-1 pb-2 text-sm text-muted">Nada para decidir. Anotá con el botón +.</p>}
        {inbox.map((item) => {
          const deciding = triage === item.id;
          return (
            <div key={item.id} className="flex flex-col gap-1.5 rounded-xl bg-bg py-1.5 pl-3 pr-1.5">
              <div className="flex items-center gap-1.5">
                <span className="flex-1 text-[15px] font-medium">{item.title}</span>
                <button
                  type="button"
                  aria-label={`Descartar ${item.title}`}
                  onClick={() => onDiscard(item)}
                  className="flex size-11 cursor-pointer items-center justify-center rounded-xl text-muted"
                >
                  <Icon name="close" size={18} />
                </button>
                <button
                  type="button"
                  aria-label={`Aprender ${item.title}`}
                  aria-expanded={deciding}
                  onClick={() => setTriage(deciding ? null : item.id)}
                  className={cn(
                    "flex size-11 cursor-pointer items-center justify-center rounded-xl",
                    deciding ? "bg-ok text-white" : "bg-ok-soft text-ok-ink",
                  )}
                >
                  <Icon name="check" size={18} strokeWidth={2.5} />
                </button>
              </div>
              {deciding && (
                <div className="flex flex-wrap gap-1.5 pb-1.5">
                  {topics.map((topic) => (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => {
                        onAssign(item, topic);
                        setTriage(null);
                      }}
                      className="min-h-10 cursor-pointer rounded-full border border-line bg-surface px-3 text-[13px] font-semibold"
                    >
                      {topic.name}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      onMakeTopic(item);
                      setTriage(null);
                    }}
                    className="min-h-10 cursor-pointer rounded-full border border-dashed border-accent bg-surface px-3 text-[13px] font-semibold text-accent"
                  >
                    + Tema propio
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
  );
}
