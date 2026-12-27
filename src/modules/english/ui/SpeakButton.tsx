"use client";

import { useId } from "react";
import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { Icon, useToast } from "@/shared/ui";
import { canSpeak, useSpeech } from "../application/use-speech";

interface SpeakButtonProps {
  /** Lo que se lee, en inglés. */
  text: string;
  /** Despacio, para oír cada parte. Se muestra con su nombre en vez del parlante. */
  slow?: boolean;
  /** Con la voz de IA. Tiene un cupo por día, por eso es solo para el juego. */
  ai?: boolean;
  className?: string;
}

/** Escuchar una palabra o una oración en inglés. En un navegador sin voces no aparece. */
export function SpeakButton({ text, slow = false, ai = false, className }: SpeakButtonProps) {
  const toast = useToast();
  const { isPlaying, toggle } = useSpeech(useId(), {
    ai,
    onProblem: (problem) =>
      toast.show({ message: problem === "no-voice" ? t("This device has no English voice. Add one in its settings.") : t("That couldn't be read aloud. Try again.") }),
  });
  if (!canSpeak() || !text.trim()) return null;
  return (
    <button
      type="button"
      aria-pressed={isPlaying}
      aria-label={slow ? t("Listen to “{text}” slowly", { text }) : t("Listen to “{text}”", { text })}
      onClick={() => toggle(text, slow)}
      className={cn(
        "flex h-11 min-w-11 flex-none cursor-pointer items-center justify-center rounded-full text-sm font-semibold transition-transform active:scale-90",
        slow && "px-4",
        isPlaying && "animate-pulse",
        className,
      )}
    >
      {slow ? t("Slow") : <Icon name="speaker" size={22} />}
    </button>
  );
}

/** Los dos juntos sobre la tarjeta de color: normal y despacio. */
export function SpeakPair({ text, ai }: { text: string; ai?: boolean }) {
  if (!canSpeak()) return null;
  return (
    <div className="flex items-center justify-center gap-2">
      <SpeakButton text={text} ai={ai} className="w-14 bg-current/15" />
      <SpeakButton text={text} slow ai={ai} className="bg-current/15" />
    </div>
  );
}
