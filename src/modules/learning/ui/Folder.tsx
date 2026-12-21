"use client";

import { useId, type ReactNode } from "react";
import { Icon, type IconName } from "@/shared/ui";

interface FolderProps {
  icon: IconName;
  title: string;
  /** Dato corto a la derecha del título (ej. "3 temas"). */
  meta?: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}

/** Carpeta de Aprender: una cabecera que despliega su contenido. */
export function Folder({ icon, title, meta, open, onToggle, children }: FolderProps) {
  const contentId = useId();
  return (
    <section className="rounded-2xl bg-surface">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={contentId}
        onClick={onToggle}
        className="flex min-h-15 w-full cursor-pointer items-center gap-3 rounded-2xl px-4 py-3 text-left hover:bg-surface-muted/60"
      >
        <span className="flex size-9 flex-none items-center justify-center rounded-xl bg-accent-soft text-accent-ink">
          <Icon name={icon} size={20} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="font-display text-lg leading-tight font-bold">{title}</span>
          {meta && <span className="text-[13px] text-muted">{meta}</span>}
        </span>
        <Icon name={open ? "chevronUp" : "chevronDown"} size={18} className="flex-none text-muted" />
      </button>
      {open && (
        <div id={contentId} className="flex flex-col gap-1 px-3 pb-3">
          {children}
        </div>
      )}
    </section>
  );
}
