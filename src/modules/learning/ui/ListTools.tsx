"use client";

import { useState, type ClipboardEvent } from "react";
import { plural, t, type PlainMessage } from "@/shared/i18n";
import { Icon, Sheet, SheetActions, useToast, type IconName } from "@/shared/ui";
import { newLines, type ListLine } from "../domain/text-list";

interface ListToolsProps {
  /** De quién es la lista: el proyecto o el tema. */
  name: string;
  /** La lista entera como texto. Vacía = todavía no hay nada para copiar. */
  text: string;
  /** Lo que ya está, para no agregarlo de nuevo. */
  existing: string[];
  onAdd: (lines: ListLine[]) => void;
  placeholder: PlainMessage;
  /** El texto con el que se abre la ventana de pegar, o null si está cerrada. */
  pasting: string | null;
  onPasting: (text: string | null) => void;
}

/** Copiar la lista entera, o pegar varias cosas juntas. */
export function ListTools({ name, text, existing, onAdd, placeholder, pasting, onPasting }: ListToolsProps) {
  const toast = useToast();
  // Sin permiso para copiar se muestra el texto, para copiarlo a mano.
  const [manual, setManual] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      toast.show({ message: t("List copied") });
    } catch {
      setManual(true);
    }
  };
  return (
    <div className="flex gap-2">
      {text && <ToolButton icon="copy" label={t("Copy list")} onClick={() => void copy()} />}
      <ToolButton icon="paste" label={t("Paste list")} onClick={() => onPasting("")} />
      <Sheet open={pasting !== null} onClose={() => onPasting(null)} title={t("Add several to {name}", { name })}>
        <PasteForm
          initial={pasting ?? ""}
          existing={existing}
          placeholder={placeholder}
          onAdd={(lines) => {
            onAdd(lines);
            onPasting(null);
          }}
        />
      </Sheet>
      <Sheet open={manual} onClose={() => setManual(false)} title={t("Copy list")}>
        <textarea
          readOnly
          aria-label={t("Copy list")}
          rows={10}
          value={text}
          onFocus={(e) => e.currentTarget.select()}
          className="w-full resize-none rounded-2xl bg-bg p-4 text-base"
        />
      </Sheet>
    </div>
  );
}

function PasteForm({ initial, existing, placeholder, onAdd }: { initial: string; existing: string[]; placeholder: PlainMessage; onAdd: (lines: ListLine[]) => void }) {
  const [text, setText] = useState(initial);
  const { lines, repeated } = newLines(text, existing);
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (lines.length > 0) onAdd(lines);
      }}
    >
      <textarea
        aria-label={t("One per line")}
        aria-describedby="paste-hint"
        rows={8}
        value={text}
        placeholder={t(placeholder)}
        onChange={(e) => setText(e.target.value)}
        className="w-full resize-none rounded-2xl bg-bg p-4 text-base leading-relaxed placeholder:text-muted"
      />
      <p id="paste-hint" role="status" className="text-[13px] text-muted">
        {repeated > 0 ? plural(repeated, "{count} is already there, so it won't be added.", "{count} are already there, so they won't be added.") : t("One per line")}
      </p>
      <SheetActions saveLabel={lines.length > 0 ? t("Add {count}", { count: lines.length }) : t("Add")} disabled={lines.length === 0} />
    </form>
  );
}

function ToolButton({ icon, label, onClick }: { icon: IconName; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-3 text-sm font-semibold text-muted transition-colors hover:text-ink active:bg-bg"
    >
      <Icon name={icon} size={18} />
      {label}
    </button>
  );
}

/** Pegar varios renglones en un campo de uno solo los juntaría: en ese caso se abre la ventana de pegar. */
export function pastedList(e: ClipboardEvent<HTMLInputElement>): string | null {
  const text = e.clipboardData.getData("text");
  if (newLines(text, []).lines.length < 2) return null;
  e.preventDefault();
  return text;
}
