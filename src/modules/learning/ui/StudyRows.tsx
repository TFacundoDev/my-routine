"use client";

import type { ReactNode } from "react";
import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { Icon } from "@/shared/ui";
import type { DragProps } from "@/shared/ui/SortableList";
import type { ProjectTask, TopicItem } from "../domain/learning";
import { ConceptTag } from "./ConceptTag";

/** Lo que las listas necesitan para mostrar qué está marcado hoy y para marcarlo. */
export interface StudyPicker {
  date: string;
  /** Conceptos y proyectos (sin idea) marcados, por id. */
  isPicked: (id: string) => boolean;
  toggleProject: (projectId: string) => void;
  toggleIdea: (projectId: string, task: ProjectTask) => void;
  addDoneIdea: (projectId: string, text: string) => void;
  concept: (item: TopicItem) => { picked: boolean; seen: string | undefined; onToggle: () => void; onLearned: (learned: boolean) => void };
}

interface PickRowProps {
  title: string;
  /** De qué proyecto o tema es, cuando no se ve por el lugar donde está. */
  hint?: string | undefined;
  picked: boolean;
  onToggle: () => void;
  /** Si la fila se puede arrastrar para ordenarla. */
  drag?: DragProps;
  trailing?: ReactNode;
  children?: ReactNode;
}

/** Algo que se puede marcar como hecho hoy. Se marcan todos los que quieras. */
export function PickRow({ title, hint, picked, onToggle, drag, trailing, children }: PickRowProps) {
  return (
    <li {...drag} className={cn("flex flex-col rounded-2xl", !drag && "transition-colors", picked ? "bg-learn-soft text-learn-ink" : "bg-bg", drag?.className)}>
      <button
        type="button"
        aria-pressed={picked}
        onClick={onToggle}
        className="flex min-h-13 w-full cursor-pointer items-center gap-3 rounded-2xl px-3 py-2 text-left transition-transform active:scale-[0.98]"
      >
        <span className={cn("flex size-7 flex-none items-center justify-center rounded-full border-2", picked ? "border-learn bg-learn text-bg" : "border-line")}>
          {picked && <Icon name="check" size={16} strokeWidth={3} className="animate-[bounce-in_320ms_ease-out]" />}
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-[15px] leading-snug font-semibold break-words">{title}</span>
          {hint && <span className={cn("truncate text-[13px]", !picked && "text-muted")}>{hint}</span>}
        </span>
        {trailing}
      </button>
      {children}
    </li>
  );
}

interface ConceptPickRowProps {
  item: TopicItem;
  hint?: string | undefined;
  /** Última vez que se vio, si fue otro día. */
  seen: string | undefined;
  picked: boolean;
  onToggle: () => void;
  onLearned: (learned: boolean) => void;
}

/** Un concepto: marcado, se puede dar por aprendido ahí mismo. */
export function ConceptPickRow({ item, hint, seen, picked, onToggle, onLearned }: ConceptPickRowProps) {
  const learned = item.status === 2;
  return (
    <PickRow title={item.title} hint={hint} picked={picked} onToggle={onToggle} trailing={<ConceptTag status={item.status} seen={seen} />}>
      {picked && (
        <button
          type="button"
          aria-pressed={learned}
          onClick={() => onLearned(!learned)}
          className="min-h-10 cursor-pointer self-start pr-4 pb-2 pl-13 text-left text-sm font-semibold underline underline-offset-4"
        >
          {learned ? t("I'm still learning it") : t("I've learned it")}
        </button>
      )}
    </PickRow>
  );
}

interface FolderRowProps {
  title: string;
  hint?: string;
  picked: number;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}

/** Un proyecto, una categoría o un tema, que se despliega con lo de adentro. Dice cuántas cosas marcaste hoy. */
export function FolderRow({ title, hint, picked, open, onToggle, children }: FolderRowProps) {
  return (
    <li className="flex flex-col">
      <button type="button" aria-expanded={open} onClick={onToggle} className="flex min-h-12 w-full cursor-pointer items-center gap-2 px-1 text-left">
        <span className="min-w-0 flex-1 truncate text-base font-semibold">{title}</span>
        {picked > 0 ? (
          <span className="flex-none rounded-full bg-learn-soft px-2.5 py-0.5 text-[13px] font-bold text-learn-ink">{t("{count} today", { count: picked })}</span>
        ) : (
          hint && <span className="flex-none text-[13px] text-muted">{hint}</span>
        )}
        <Icon name={open ? "chevronUp" : "chevronDown"} size={18} className="flex-none text-muted" />
      </button>
      {open && <div className="flex animate-[fade-in_160ms_ease-out] flex-col gap-1.5 pb-3">{children}</div>}
    </li>
  );
}
