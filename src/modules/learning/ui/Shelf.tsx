"use client";

import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { useState, type ButtonHTMLAttributes, type ReactNode, type Ref } from "react";
import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { useIsDesktop } from "@/shared/hooks/use-media-query";
import { Icon, TONES, type Tone } from "@/shared/ui";
import { HOLDABLE, LIFTED, useHoldToMove } from "@/shared/ui/SortableList";
import { InlineText } from "./InlineText";
import { FOLDER, HoldBoard, useCardLifted, useFolderDrop } from "./hold-board";

export interface ShelfItem {
  id: string;
  title: string;
  /** Lo que va en el cuadrito: cuántas cosas hay o un ícono. */
  badge: ReactNode;
  /** Color del cuadrito. "neutral" cuando no hay nada pendiente adentro. */
  tone: Tone;
  /** Lo que dice el cuadrito, para lectores de pantalla (ej. "3 ideas to do"). */
  hint?: string;
  /** Avance, debajo del nombre. */
  bar?: ReactNode;
  content: ReactNode;
  /** No se ordena: queda siempre al final. */
  fixed?: boolean;
  /** Cambiarle el nombre o borrarla. Los botones aparecen al abrirla. */
  nameLabel?: string;
  onRename?: (name: string) => void;
  onDelete?: () => void;
}

interface ShelfProps {
  label: string;
  items: ShelfItem[];
  /** Cuál está abierto; null: ninguno (en la compu, el primero). */
  open: string | null;
  onOpen: (id: string | null) => void;
  /** Se soltó una carpeta en el lugar de otra. */
  onMove: (fromId: string, toId: string) => void;
  /** Las tarjetas de adentro también se mueven: entre ellas o a otra carpeta. */
  onMoveCard?: (fromId: string, toId: string) => void;
  onDropCard?: (cardId: string, folderId: string) => void;
  renderCard?: (id: string) => ReactNode;
  /** Una carpeta más que aparece solo mientras se arrastra una tarjeta, para poder soltarla ahí. */
  whileLifted?: ShelfItem | undefined;
  /** Va debajo de la lista. */
  footer?: ReactNode;
}

/**
 * Las carpetas de Aprendizaje (categorías de temas y proyectos). En el celular se despliegan en el lugar, de a una;
 * en la compu quedan a la izquierda y lo de adentro de la elegida se ve al costado, sin dejar huecos.
 * Se ordenan manteniéndolas apretadas.
 */
export function Shelf({ onMove, onMoveCard, onDropCard, renderCard, ...props }: ShelfProps) {
  const isDesktop = useIsDesktop();
  return (
    <HoldBoard
      onMoveFolder={onMove}
      onMoveCard={onMoveCard}
      onDropCard={onDropCard}
      renderCard={renderCard}
      // En el celular, una carpeta abierta es larga: se cierra para poder moverla.
      onLiftFolder={() => !isDesktop && props.onOpen(null)}
    >
      {isDesktop ? <SideShelf {...props} onMove={onMove} /> : <StackedShelf {...props} onMove={onMove} />}
    </HoldBoard>
  );
}

type InnerProps = Omit<ShelfProps, "onMoveCard" | "onDropCard" | "renderCard">;

/** Las carpetas que se ordenan, y la que aparece mientras se arrastra una tarjeta. */
function useFolders({ items, whileLifted, onMove }: InnerProps) {
  const lifted = useCardLifted();
  const movable = items.filter((item) => !item.fixed);
  return {
    shown: lifted && whileLifted ? [...items, whileLifted] : items,
    sortable: movable.map((item) => `${FOLDER}${item.id}`),
    step: (item: ShelfItem) => (by: -1 | 1) => {
      const neighbor = movable[movable.indexOf(item) + by];
      if (neighbor) onMove(item.id, neighbor.id);
    },
  };
}

function StackedShelf(props: InnerProps) {
  const { label, open, onOpen, footer } = props;
  const { shown, sortable, step } = useFolders(props);
  return (
    <div className="flex flex-col gap-2">
      <SortableContext items={sortable} strategy={verticalListSortingStrategy}>
        <ul aria-label={label} className="flex flex-col gap-2">
          {shown.map((item) => {
            const expanded = open === item.id;
            return (
              <Folder key={item.id} item={item} onStep={step(item)} className="bg-surface">
                {(grip) => (
                  <>
                    <Editable item={item} active={expanded}>
                      <h2 className="min-w-0 flex-1">
                        <button {...grip} type="button" aria-expanded={expanded} aria-label={nameOf(item)} onClick={() => onOpen(expanded ? null : item.id)}>
                          <Label item={item} whole={expanded} />
                          <Icon name={expanded ? "chevronUp" : "chevronDown"} size={20} className="flex-none text-muted" />
                        </button>
                      </h2>
                    </Editable>
                    {expanded && <div className="animate-[fade-in_160ms_ease-out] px-3 pb-3">{item.content}</div>}
                  </>
                )}
              </Folder>
            );
          })}
        </ul>
      </SortableContext>
      {footer}
    </div>
  );
}

function SideShelf(props: InnerProps) {
  const { label, items, open, onOpen, footer } = props;
  const { shown, sortable, step } = useFolders(props);
  const selected = items.find((i) => i.id === open) ?? items[0];
  return (
    <div className="grid grid-cols-[320px_minmax(0,1fr)] items-start gap-6">
      <div className="sticky top-5 -m-1 flex max-h-[calc(100dvh-2.5rem)] flex-col gap-1 overflow-y-auto p-1">
        <SortableContext items={sortable} strategy={verticalListSortingStrategy}>
          <ul aria-label={label} className="flex flex-col gap-1">
            {shown.map((item) => {
              const active = item.id === selected?.id;
              return (
                <Folder key={item.id} item={item} onStep={step(item)} className={cn("transition-colors", active ? "bg-surface" : "hover:bg-surface/60")}>
                  {(grip) => (
                    <button {...grip} type="button" aria-current={active ? "true" : undefined} aria-label={nameOf(item)} onClick={() => onOpen(item.id)}>
                      <Label item={item} />
                    </button>
                  )}
                </Folder>
              );
            })}
          </ul>
        </SortableContext>
        {footer}
      </div>
      {selected && (
        <section key={selected.id} aria-labelledby="shelf-title" className="flex animate-[fade-in_160ms_ease-out] flex-col gap-4 rounded-3xl bg-surface p-5">
          <Editable item={selected} active>
            <h2 id="shelf-title" className="min-w-0 flex-1 font-display text-2xl font-bold break-words">
              {selected.title}
            </h2>
          </Editable>
          {selected.content}
        </section>
      )}
    </div>
  );
}

/** El nombre de una carpeta abierta, con los botones para cambiarlo y para borrarla al lado. */
function Editable({ item, active, children }: { item: ShelfItem; active: boolean; children: ReactNode }) {
  const [renaming, setRenaming] = useState(false);
  const { title, nameLabel, onRename, onDelete } = item;
  if (!active || !onRename || !onDelete) return children;
  if (renaming)
    return (
      <div className="flex min-h-17 items-center px-3">
        <InlineText value={title} label={nameLabel ?? title} startEditing onEditingChange={(editing) => !editing && setRenaming(false)} onSave={onRename} />
      </div>
    );
  const button = "flex size-11 flex-none cursor-pointer items-center justify-center rounded-xl";
  return (
    <div className="flex items-center pr-1">
      {children}
      <button
        type="button"
        aria-label={t("Rename {name}", { name: title })}
        title={t("Rename")}
        onClick={() => setRenaming(true)}
        className={cn(button, "text-muted hover:text-ink")}
      >
        <Icon name="edit" size={18} />
      </button>
      <button type="button" aria-label={t("Delete {name}", { name: title })} title={t("Delete")} onClick={onDelete} className={cn(button, "text-danger")}>
        <Icon name="trash" size={18} />
      </button>
    </div>
  );
}

interface FolderProps {
  item: ShelfItem;
  onStep: (by: -1 | 1) => void;
  className?: string;
  /** Lo que se pone en su botón: por ahí se la agarra y ahí se le sueltan tarjetas. */
  children: (grip: ButtonHTMLAttributes<HTMLButtonElement> & { ref: Ref<HTMLButtonElement> }) => ReactNode;
}

function Folder({ item, onStep, className, children }: FolderProps) {
  const { node, grip, isDragging } = useHoldToMove(`${FOLDER}${item.id}`, onStep);
  const { dropRef, isOver } = useFolderDrop(item.id);
  return (
    <li {...(!item.fixed && node)} className={cn("rounded-3xl", isOver ? "bg-learn-soft ring-2 ring-learn" : className, isDragging && cn(LIFTED, "bg-surface ring-learn"))}>
      {children({ ...(!item.fixed && grip), ref: dropRef, className: cn(ROW, HOLDABLE) })}
    </li>
  );
}

const ROW = "flex min-h-17 w-full cursor-pointer items-center gap-3 rounded-3xl p-3 text-left";
const nameOf = (item: ShelfItem) => (item.hint ? `${item.title} ${item.hint}` : item.title);

function Label({ item, whole = false }: { item: ShelfItem; whole?: boolean }) {
  return (
    <>
      <span aria-hidden="true" className={cn("flex size-11 flex-none items-center justify-center rounded-xl font-display text-xl font-bold tabular-nums", TONES[item.tone].soft)}>
        {item.badge}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-2">
        <span className={cn("text-base font-semibold", whole ? "break-words" : "truncate")}>{item.title}</span>
        {item.bar}
      </span>
    </>
  );
}
