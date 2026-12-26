"use client";

import { useState } from "react";
import { plural, t } from "@/shared/i18n";
import { Button, TextAreaField, useToast } from "@/shared/ui";
import { useWordMutations } from "../application/use-english";
import type { Word } from "../domain/english";
import { meaningPrompt, parseMeanings } from "../domain/meanings";
import { WordPicker } from "./WordPicker";

/** Completar muchas palabras con Claude: elegir, copiar el pedido, pegar la respuesta y guardar. */
export function CompleteWords({ words, onDone }: { words: Word[]; onDone: () => void }) {
  const { save } = useWordMutations();
  const toast = useToast();
  const [selected, setSelected] = useState<ReadonlySet<string>>(() => new Set(words.map((w) => w.id)));
  const [step, setStep] = useState<"choose" | "paste">("choose");
  const [prompt, setPrompt] = useState("");
  const [reply, setReply] = useState("");
  const [copied, setCopied] = useState(true);
  const chosen = words.filter((w) => selected.has(w.id));
  const meanings = parseMeanings(reply, chosen);

  const copy = async () => {
    const text = meaningPrompt(chosen);
    setPrompt(text);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // Sin permiso para copiar: se muestra el texto para copiarlo a mano.
      setCopied(false);
    }
    setStep("paste");
  };

  const apply = () => {
    for (const m of meanings) {
      const word = chosen.find((w) => w.id === m.id);
      if (word) save.mutate({ ...word, translation: m.translation, sentence: m.sentence });
    }
    toast.show({ message: plural(meanings.length, "{count} word completed", "{count} words completed") });
    onDone();
  };

  if (step === "choose")
    return (
      <div className="flex flex-col gap-3">
        <p className="text-sm text-muted">{t("Choose the words. We'll copy a message for you to paste into Claude.")}</p>
        <WordPicker words={words} selected={selected} onChange={setSelected} />
        <Button variant="primary" size="lg" disabled={chosen.length === 0} onClick={() => void copy()}>
          {t("Copy message ({count})", { count: chosen.length })}
        </Button>
      </div>
    );

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm">
        {copied ? t("Copied. Paste it into Claude, copy the answer and paste it here.") : t("Copy this text, paste it into Claude and bring back the answer.")}
      </p>
      {!copied && <textarea readOnly rows={5} value={prompt} onFocus={(e) => e.target.select()} className="rounded-xl border border-line bg-bg px-3 py-2 text-sm" />}
      <a href="https://claude.ai/new" target="_blank" rel="noopener noreferrer" className="self-start text-sm font-semibold text-accent">
        {t("Open Claude")}
      </a>
      <TextAreaField
        label={t("Claude's answer")}
        rows={6}
        placeholder="bottleneck | cuello de botella | The database is the bottleneck."
        value={reply}
        onChange={(e) => setReply(e.target.value)}
      />
      {reply.trim() &&
        (meanings.length === 0 ? (
          <p className="text-sm text-danger">{t("None of your words are there. Each line should be: word | translation | sentence.")}</p>
        ) : (
          <ul className="flex flex-col gap-1.5">
            {meanings.map((m) => (
              <li key={m.id} className="rounded-xl bg-bg px-3 py-2 text-sm">
                <span className="font-semibold">{m.word}</span> — {m.translation}
                {m.sentence && <span className="block text-muted italic">{m.sentence}</span>}
              </li>
            ))}
          </ul>
        ))}
      <Button variant="primary" size="lg" disabled={meanings.length === 0} onClick={apply}>
        {meanings.length > 0 ? t("Save ({count})", { count: meanings.length }) : t("Save")}
      </Button>
      <Button variant="link" className="self-start" onClick={() => setStep("choose")}>
        {t("Change the chosen words")}
      </Button>
    </div>
  );
}
