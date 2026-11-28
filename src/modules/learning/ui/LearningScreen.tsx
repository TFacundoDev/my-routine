"use client";

import { useState } from "react";
import { Button, Fab, Sheet, useToast, useConfirm } from "@/shared/ui";
import { useLearning, useLearningActions } from "../application/use-learning";
import { InboxPanel } from "./InboxPanel";
import { TopicCard } from "./TopicCard";

export function LearningScreen() {
  const toast = useToast();
  const confirm = useConfirm();
  const { data } = useLearning();
  const actions = useLearningActions();
  const [inboxOpen, setInboxOpen] = useState(false);
  const [openTopic, setOpenTopic] = useState<string | null>(null);
  const [newTopicOpen, setNewTopicOpen] = useState(false);
  const [topicDraft, setTopicDraft] = useState("");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [capture, setCapture] = useState("");

  if (!data) return <p className="pt-10 text-sm text-muted">Cargando…</p>;
  const { topics, items, inbox } = data;
  const learned = items.filter((i) => i.status === 2).length;
  const doing = items.filter((i) => i.status === 1);

  const addCapture = () => {
    const title = capture.trim();
    if (!title) return;
    actions.addInbox.mutate(title, {
      onSuccess: (created) => toast.showUndo("Anotado en la bandeja", () => actions.deleteInbox.mutate(created.id)),
    });
    setCapture("");
    setSheetOpen(false);
  };

  return (
    <div className="flex flex-col gap-2 pb-44 lg:pb-28">
      <p className="pt-2 text-[13px] font-medium text-muted">
        {learned} {learned === 1 ? "concepto aprendido" : "conceptos aprendidos"} · {doing.length} en curso
      </p>

      {/* En la compu: bandeja y "en curso" a la izquierda, los temas a la derecha. */}
      <div className="flex flex-col gap-2 lg:grid lg:grid-cols-[320px_minmax(0,1fr)] lg:items-start lg:gap-6">
      <div className="flex flex-col gap-2 lg:sticky lg:top-6">
      <InboxPanel
        inbox={inbox}
        topics={topics}
        open={inboxOpen}
        onToggle={() => setInboxOpen((o) => !o)}
        onDiscard={async (item) => {
          if (!(await confirm({ title: `¿Descartar «${item.title}»?`, message: "Se borra de la bandeja.", confirmLabel: "Descartar" }))) return;
          actions.deleteInbox.mutate(item.id);
          toast.showUndo("Descartado", () => actions.restore.mutate({ kind: "inbox", id: item.id }));
        }}
        onAssign={(item, topic) => {
          actions.addItem.mutate(
            { topicId: topic.id, title: item.title },
            {
              onSuccess: (created) => {
                actions.deleteInbox.mutate(item.id);
                toast.showUndo(`Guardado en ${topic.name}`, () => {
                  actions.deleteItem.mutate(created.id);
                  actions.restore.mutate({ kind: "inbox", id: item.id });
                });
              },
            },
          );
        }}
        onMakeTopic={(item) => {
          actions.addTopic.mutate(item.title, {
            onSuccess: (created) => {
              actions.deleteInbox.mutate(item.id);
              setOpenTopic(created.id);
              toast.showUndo(`Nuevo tema: ${item.title}`, () => {
                actions.deleteTopic.mutate(created.id);
                actions.restore.mutate({ kind: "inbox", id: item.id });
              });
            },
          });
        }}
      />

      {doing.length > 0 && (
        <section aria-label="En curso" className="flex flex-col gap-1 rounded-2xl bg-inverse px-3.5 py-3 text-inverse-ink">
          <span className="text-[11px] font-bold tracking-wider opacity-70">EN CURSO</span>
          <span className="text-[15px] font-semibold">
            {doing.slice(0, 2).map((i) => i.title).join(" · ")}
            {doing.length > 2 && ` · +${doing.length - 2}`}
          </span>
        </section>
      )}
      </div>

      <div className="flex flex-col gap-2">
      <div className="mt-2 flex items-center justify-between lg:mt-0">
        <h2 className="font-display text-xl font-bold">Temas</h2>
        <Button variant="link" onClick={() => setNewTopicOpen((o) => !o)}>
          + Tema
        </Button>
      </div>
      {newTopicOpen && (
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!topicDraft.trim()) return;
            actions.addTopic.mutate(topicDraft, { onSuccess: (t) => setOpenTopic(t.id) });
            setTopicDraft("");
            setNewTopicOpen(false);
          }}
        >
          <input
            aria-label="Nombre del tema"
            value={topicDraft}
            onChange={(e) => setTopicDraft(e.target.value)}
            placeholder="Ej. Redis"
            className="h-12 min-w-0 flex-1 rounded-xl border border-line bg-surface px-3 text-[15px]"
          />
          <Button type="submit" variant="primary" className="h-12">
            Crear
          </Button>
        </form>
      )}

      {topics.map((topic) => (
        <TopicCard
          key={topic.id}
          topic={topic}
          items={items.filter((i) => i.topicId === topic.id)}
          open={openTopic === topic.id}
          onToggle={() => setOpenTopic((id) => (id === topic.id ? null : topic.id))}
          onSaveItem={(item) => actions.saveItem.mutate(item)}
          onDeleteItem={async (item) => {
            if (!(await confirm({ title: `¿Quitar «${item.title}»?`, message: `Se borra del tema ${topic.name}.`, confirmLabel: "Quitar" }))) return;
            actions.deleteItem.mutate(item.id);
            toast.showUndo(`«${item.title}» quitado`, () => actions.restore.mutate({ kind: "item", id: item.id }));
          }}
          onAddItem={(title) => actions.addItem.mutate({ topicId: topic.id, title })}
          onSaveNotes={(notes) => actions.saveTopic.mutate({ ...topic, notes })}
          onDeleteTopic={async () => {
            const count = items.filter((i) => i.topicId === topic.id).length;
            const message = count > 0 ? `Se borra junto con sus ${count} ${count === 1 ? "concepto" : "conceptos"}.` : undefined;
            if (!(await confirm({ title: `¿Eliminar el tema «${topic.name}»?`, message }))) return;
            actions.deleteTopic.mutate(topic.id);
            toast.showUndo(`Tema «${topic.name}» eliminado`, () => actions.restore.mutate({ kind: "topic", id: topic.id }));
          }}
        />
      ))}
      </div>
      </div>

      <Fab label="Anotar un concepto" onClick={() => setSheetOpen(true)} />
      <Sheet open={sheetOpen} onClose={() => setSheetOpen(false)} title="Anotar un concepto">
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            addCapture();
          }}
        >
          <input
            aria-label="Concepto"
            value={capture}
            onChange={(e) => setCapture(e.target.value)}
            placeholder="Ej. gRPC, colas de mensajes…"
            className="h-13 rounded-xl border border-line bg-surface px-3.5 text-base"
          />
          <p className="text-[13px] text-muted">Va a la bandeja. Decidís después si lo aprendés.</p>
          <Button type="submit" variant="primary" size="lg">
            Anotar
          </Button>
        </form>
      </Sheet>
    </div>
  );
}
