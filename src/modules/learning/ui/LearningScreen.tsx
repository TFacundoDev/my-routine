"use client";

import { useState } from "react";
import { useIsDesktop } from "@/shared/hooks/use-media-query";
import { Button, Fab, Icon, MasterDetail, MasterItem, ProgressBar, Sheet, useConfirm, useToast } from "@/shared/ui";
import { useLearning, useLearningActions } from "../application/use-learning";
import { topicProgress, type InboxItem, type Project, type Topic, type TopicItem } from "../domain/learning";
import { InboxList, InboxPanel } from "./InboxPanel";
import { ProjectsPanel } from "./ProjectsPanel";
import { TopicBody, TopicCard } from "./TopicCard";

/** En la compu, la bandeja y los proyectos se eligen en la lista como si fueran un tema más. */
const INBOX = "inbox";
const PROJECTS = "projects";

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
  const isDesktop = useIsDesktop();
  const [selected, setSelected] = useState<string | null>(null);

  if (!data) return <p className="pt-10 text-sm text-muted">Cargando…</p>;
  const { topics, items, inbox, projects } = data;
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

  // Acciones compartidas por la versión de celular y la de compu.
  const discardInbox = async (item: InboxItem) => {
    if (!(await confirm({ title: `¿Descartar «${item.title}»?`, message: "Se borra de la bandeja.", confirmLabel: "Descartar" }))) return;
    actions.deleteInbox.mutate(item.id);
    toast.showUndo("Descartado", () => actions.restore.mutate({ kind: "inbox", id: item.id }));
  };
  const assignInbox = (item: InboxItem, topic: Topic) => {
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
  };
  const makeTopic = (item: InboxItem) => {
    actions.addTopic.mutate(item.title, {
      onSuccess: (created) => {
        actions.deleteInbox.mutate(item.id);
        setOpenTopic(created.id);
        setSelected(created.id);
        toast.showUndo(`Nuevo tema: ${item.title}`, () => {
          actions.deleteTopic.mutate(created.id);
          actions.restore.mutate({ kind: "inbox", id: item.id });
        });
      },
    });
  };
  const topicActions = (topic: Topic) => ({
    onSaveItem: (item: TopicItem) => actions.saveItem.mutate(item),
    onDeleteItem: async (item: TopicItem) => {
      if (!(await confirm({ title: `¿Quitar «${item.title}»?`, message: `Se borra del tema ${topic.name}.`, confirmLabel: "Quitar" }))) return;
      actions.deleteItem.mutate(item.id);
      toast.showUndo(`«${item.title}» quitado`, () => actions.restore.mutate({ kind: "item", id: item.id }));
    },
    onAddItem: (title: string) => actions.addItem.mutate({ topicId: topic.id, title }),
    onSaveNotes: (notes: string) => actions.saveTopic.mutate({ ...topic, notes }),
    onDeleteTopic: async () => {
      const count = items.filter((i) => i.topicId === topic.id).length;
      const message = count > 0 ? `Se borra junto con sus ${count} ${count === 1 ? "concepto" : "conceptos"}.` : undefined;
      if (!(await confirm({ title: `¿Eliminar el tema «${topic.name}»?`, message }))) return;
      actions.deleteTopic.mutate(topic.id);
      if (selected === topic.id) setSelected(null);
      toast.showUndo(`Tema «${topic.name}» eliminado`, () => actions.restore.mutate({ kind: "topic", id: topic.id }));
    },
  });

  const projectActions = {
    onAdd: (name: string) => actions.addProject.mutate(name),
    onRename: (project: Project, name: string) => actions.saveProject.mutate({ ...project, name }),
    onDelete: async (project: Project) => {
      if (!(await confirm({ title: `¿Quitar el proyecto «${project.name}»?`, confirmLabel: "Quitar" }))) return;
      actions.deleteProject.mutate(project.id);
      toast.showUndo(`«${project.name}» quitado`, () => actions.restore.mutate({ kind: "project", id: project.id }));
    },
  };

  const newTopicForm = newTopicOpen && (
    <form
      className="flex gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (!topicDraft.trim()) return;
        actions.addTopic.mutate(topicDraft, {
          onSuccess: (t) => {
            setOpenTopic(t.id);
            setSelected(t.id);
          },
        });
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
  );

  const doingCard = doing.length > 0 && (
    <section aria-label="En curso" className="flex flex-col gap-1 rounded-2xl bg-inverse px-3.5 py-3 text-inverse-ink">
      <span className="text-[11px] font-bold tracking-wider opacity-70">EN CURSO</span>
      <span className="text-[15px] font-semibold">
        {doing
          .slice(0, 2)
          .map((i) => i.title)
          .join(" · ")}
        {doing.length > 2 && ` · +${doing.length - 2}`}
      </span>
    </section>
  );

  // En la compu: por defecto la bandeja si tiene algo; si no, el primer tema.
  const current = selected ?? (inbox.length > 0 ? INBOX : (topics[0]?.id ?? INBOX));
  const currentTopic = topics.find((t) => t.id === current);

  return (
    <div className="flex flex-col gap-2 pb-44 lg:pb-28">
      <p className="pt-2 text-[13px] font-medium text-muted">
        {learned} {learned === 1 ? "concepto aprendido" : "conceptos aprendidos"} · {doing.length} en curso
      </p>

      {isDesktop ? (
        <MasterDetail
          list={
            <>
              <Button variant="primary" className="mb-2" onClick={() => setSheetOpen(true)}>
                <Icon name="plus" size={18} />
                Anotar un concepto
              </Button>
              <MasterItem
                title={
                  <span className="flex items-center gap-2">
                    <Icon name="inbox" size={18} className="text-muted" />
                    Bandeja
                  </span>
                }
                subtitle={inbox.length === 0 ? "Nada para decidir" : `${inbox.length} sin decidir`}
                active={current === INBOX}
                onSelect={() => setSelected(INBOX)}
                trailing={
                  inbox.length > 0 && (
                    <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-gym px-1.5 text-[13px] font-bold text-white">{inbox.length}</span>
                  )
                }
              />
              <MasterItem
                title={
                  <span className="flex items-center gap-2">
                    <Icon name="folder" size={18} className="text-muted" />
                    Proyectos
                  </span>
                }
                subtitle={projects.length === 0 ? "Ninguno todavía" : `${projects.length} ${projects.length === 1 ? "proyecto" : "proyectos"}`}
                active={current === PROJECTS}
                onSelect={() => setSelected(PROJECTS)}
              />
              <div className="mt-3 flex items-center justify-between px-3">
                <h2 className="text-xs font-bold tracking-wider text-muted">TEMAS</h2>
                <Button variant="link" className="min-h-9" onClick={() => setNewTopicOpen((o) => !o)}>
                  + Tema
                </Button>
              </div>
              {newTopicForm}
              {topics.map((topic) => {
                const { learned: done, total } = topicProgress(items.filter((i) => i.topicId === topic.id));
                return (
                  <MasterItem
                    key={topic.id}
                    title={topic.name}
                    subtitle={
                      <span className="mt-1 flex items-center gap-2">
                        <ProgressBar value={done} max={total} label={`Progreso de ${topic.name}`} className="h-1.5 flex-1" />
                        <span className="tabular-nums">
                          {done}/{total}
                        </span>
                      </span>
                    }
                    active={current === topic.id}
                    onSelect={() => setSelected(topic.id)}
                  />
                );
              })}
              {doing.length > 0 && <div className="mt-3">{doingCard}</div>}
            </>
          }
        >
          <section className="flex flex-col gap-3 rounded-2xl bg-surface p-5">
            {current === PROJECTS ? (
              <>
                <div className="flex flex-col gap-0.5">
                  <h2 className="font-display text-xl font-bold">Proyectos</h2>
                  <p className="text-[13px] text-muted">Los proyectos que vas avanzando. La lista queda; lo de cada día se reinicia.</p>
                </div>
                <ProjectsPanel projects={projects} {...projectActions} />
              </>
            ) : currentTopic ? (
              <>
                <div className="flex flex-col gap-2">
                  <h2 className="font-display text-xl font-bold">{currentTopic.name}</h2>
                  {(() => {
                    const { learned: done, total } = topicProgress(items.filter((i) => i.topicId === currentTopic.id));
                    return (
                      <span className="flex items-center gap-3">
                        <ProgressBar value={done} max={total} label={`Progreso de ${currentTopic.name}`} className="flex-1" />
                        <span className="text-[13px] font-medium text-muted">
                          {done} de {total}
                        </span>
                      </span>
                    );
                  })()}
                </div>
                <TopicBody topic={currentTopic} items={items.filter((i) => i.topicId === currentTopic.id)} notesAlwaysOpen {...topicActions(currentTopic)} />
              </>
            ) : (
              <>
                <div className="flex flex-col gap-0.5">
                  <h2 className="font-display text-xl font-bold">Bandeja</h2>
                  <p className="text-[13px] text-muted">Lo que anotaste al pasar. Decidí si lo descartás o lo mandás a un tema.</p>
                </div>
                <InboxList inbox={inbox} topics={topics} onDiscard={discardInbox} onAssign={assignInbox} onMakeTopic={makeTopic} />
              </>
            )}
          </section>
        </MasterDetail>
      ) : (
        <>
          <InboxPanel
            inbox={inbox}
            topics={topics}
            open={inboxOpen}
            onToggle={() => setInboxOpen((o) => !o)}
            onDiscard={discardInbox}
            onAssign={assignInbox}
            onMakeTopic={makeTopic}
          />
          {doingCard}
          <div className="mt-2 flex items-center justify-between">
            <h2 className="font-display text-xl font-bold">Temas</h2>
            <Button variant="link" onClick={() => setNewTopicOpen((o) => !o)}>
              + Tema
            </Button>
          </div>
          {newTopicForm}
          {topics.map((topic) => (
            <TopicCard
              key={topic.id}
              topic={topic}
              items={items.filter((i) => i.topicId === topic.id)}
              open={openTopic === topic.id}
              onToggle={() => setOpenTopic((id) => (id === topic.id ? null : topic.id))}
              {...topicActions(topic)}
            />
          ))}
          <h2 className="mt-4 font-display text-xl font-bold">Proyectos</h2>
          <ProjectsPanel projects={projects} {...projectActions} />
        </>
      )}

      {/* En la compu, anotar está arriba de la lista; el botón flotante tapaba el contenido. */}
      {!isDesktop && <Fab label="Anotar un concepto" onClick={() => setSheetOpen(true)} />}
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
