"use client";

import { useState } from "react";
import { useWordMutations } from "@/modules/english";
import { LearningCaptureForm } from "@/modules/learning";
import { Button, Fab, Icon, Sheet, TextField, useToast, type IconName } from "@/shared/ui";

type Step = "choose" | "word" | "learning" | "idea";

/**
 * Botón "+" de Hoy: anotar rápido una palabra de inglés o algo para aprender
 * (un tema nuevo o un concepto dentro de un tema), sin ir a Aprender.
 */
export function QuickCapture() {
  const [step, setStep] = useState<Step | null>(null);
  const close = () => setStep(null);
  const title = step === "word" ? "Anotar una palabra" : step === "learning" ? "Anotar para aprender" : step === "idea" ? "Idea para un proyecto" : "¿Qué querés anotar?";

  return (
    <>
      <Fab label="Anotar algo" onClick={() => setStep("choose")} />
      <Sheet open={step !== null} onClose={close} title={title}>
        {step === "choose" && (
          <div className="flex flex-col gap-2">
            <Choice icon="talk" title="Palabra de inglés" text="Va a Mis palabras para completarla después." onClick={() => setStep("word")} />
            <Choice icon="learn" title="Algo para aprender" text="Un tema nuevo o un concepto dentro de un tema." onClick={() => setStep("learning")} />
            <Choice icon="edit" title="Idea para un proyecto" text="Un cambio o algo para agregar." onClick={() => setStep("idea")} />
          </div>
        )}
        {step === "word" && <WordForm onBack={() => setStep("choose")} onDone={close} />}
        {step === "learning" && <LearningCaptureForm onBack={() => setStep("choose")} onDone={close} />}
        {step === "idea" && <LearningCaptureForm defaultTarget="idea" onBack={() => setStep("choose")} onDone={close} />}
      </Sheet>
    </>
  );
}

function Choice({ icon, title, text, onClick }: { icon: IconName; title: string; text: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-16 cursor-pointer items-center gap-3 rounded-2xl border border-line bg-surface px-3.5 py-3 text-left hover:bg-surface-muted"
    >
      <span className="flex size-10 flex-none items-center justify-center rounded-xl bg-accent-soft text-accent-ink">
        <Icon name={icon} size={22} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-[15px] font-semibold">{title}</span>
        <span className="text-[13px] text-muted">{text}</span>
      </span>
      <Icon name="chevronRight" size={18} className="flex-none text-muted" />
    </button>
  );
}

function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="-ml-1 flex min-h-11 cursor-pointer items-center gap-1 self-start text-sm font-semibold text-accent">
      <Icon name="chevronLeft" size={18} />
      Volver
    </button>
  );
}

function WordForm({ onBack, onDone }: { onBack: () => void; onDone: () => void }) {
  const { add, remove } = useWordMutations();
  const toast = useToast();
  const [text, setText] = useState("");
  const value = text.trim();

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (!value) return;
        // mutateAsync: el aviso sale aunque la ventana ya se haya cerrado.
        void add.mutateAsync(value).then((created) => toast.showUndo(`«${created.word}» anotada en Mis palabras`, () => remove.mutate(created.id)));
        onDone();
      }}
    >
      <BackButton onClick={onBack} />
      <TextField label="Palabra o frase en inglés" placeholder="Ej. bottleneck" autoCapitalize="none" autoFocus value={text} onChange={(e) => setText(e.target.value)} />
      <Button type="submit" variant="primary" size="lg" disabled={!value}>
        Anotar
      </Button>
    </form>
  );
}
