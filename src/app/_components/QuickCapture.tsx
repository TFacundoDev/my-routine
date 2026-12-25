"use client";

import { useState } from "react";
import { AddWord } from "@/modules/english";
import { LearningCaptureForm } from "@/modules/learning";
import { Fab, Icon, Sheet, type IconName } from "@/shared/ui";

type Step = "choose" | "word" | "learning" | "idea";

/**
 * Botón "+" de Hoy: anotar rápido una palabra de inglés o algo para aprender
 * (un tema nuevo o un concepto dentro de un tema), sin salir de Hoy.
 */
export function QuickCapture() {
  const [step, setStep] = useState<Step | null>(null);
  const close = () => setStep(null);
  const title = step === "word" ? "Add a word" : step === "learning" ? "Add something to learn" : step === "idea" ? "Project idea" : "What do you want to add?";

  return (
    <>
      <Fab label="Add something" onClick={() => setStep("choose")} />
      <Sheet open={step !== null} onClose={close} title={title}>
        {step === "choose" && (
          <div className="flex flex-col gap-2">
            <Choice icon="talk" title="English word" text="Save it now, complete it later." onClick={() => setStep("word")} />
            <Choice icon="learn" title="Something to learn" text="A new topic, or a concept in a topic." onClick={() => setStep("learning")} />
            <Choice icon="edit" title="Project idea" text="A change or something to add." onClick={() => setStep("idea")} />
          </div>
        )}
        {step === "word" && (
          <div className="flex flex-col gap-3">
            <BackButton onClick={() => setStep("choose")} />
            <AddWord onDone={close} />
          </div>
        )}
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
      Back
    </button>
  );
}
