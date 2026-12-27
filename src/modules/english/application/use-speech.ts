"use client";

import { useEffect, useSyncExternalStore } from "react";
import { bestEnglishVoice } from "../domain/voice";

/**
 * Lee en voz alta con las voces que ya trae el dispositivo (Web Speech API del navegador): no usa ningún servicio ni clave.
 * Hay una sola voz para toda la app: empezar algo nuevo corta lo anterior.
 */

export type SpeechProblem = "no-voice" | "failed";

const SLOW = 0.6;

/** Qué botón está sonando. */
let playing: string | null = null;
/** Se guarda mientras suena: si no, algunos navegadores la descartan y se corta a la mitad. */
let current: SpeechSynthesisUtterance | null = null;
const listeners = new Set<() => void>();

function setPlaying(id: string | null) {
  playing = id;
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const synth = () => (typeof window !== "undefined" && "speechSynthesis" in window ? window.speechSynthesis : null);

export const canSpeak = () => synth() !== null;

function stop() {
  current = null;
  synth()?.cancel();
  setPlaying(null);
}

function speak(id: string, text: string, slow: boolean, onProblem: (problem: SpeechProblem) => void) {
  const engine = synth();
  if (!engine) return;
  stop();
  const voices = engine.getVoices();
  const voice = bestEnglishVoice(voices);
  // Con la lista vacía todavía no se sabe qué hay: se prueba pidiendo inglés.
  if (!voice && voices.length > 0) return onProblem("no-voice");

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = voice?.lang.replace("_", "-") ?? "en-US";
  if (voice) utterance.voice = voice;
  utterance.rate = slow ? SLOW : 1;
  // Los avisos de una lectura que ya se cortó no tocan a la que está sonando.
  utterance.onend = () => {
    if (current === utterance) stop();
  };
  utterance.onerror = (event) => {
    if (current !== utterance) return;
    stop();
    if (event.error === "canceled" || event.error === "interrupted") return;
    onProblem(event.error === "language-unavailable" || event.error === "voice-unavailable" ? "no-voice" : "failed");
  };
  current = utterance;
  setPlaying(id);
  engine.speak(utterance);
}

/** Leer un texto desde un botón. Tocarlo mientras suena lo corta, y también se corta si el botón desaparece. */
export function useSpeech(id: string, onProblem: (problem: SpeechProblem) => void) {
  const isPlaying = useSyncExternalStore(
    subscribe,
    () => playing === id,
    () => false,
  );

  useEffect(() => {
    // Las voces se cargan la primera vez que se piden: así ya están al tocar.
    synth()?.getVoices();
    return () => {
      if (playing === id) stop();
    };
  }, [id]);

  return { isPlaying, toggle: (text: string, slow = false) => (isPlaying ? stop() : speak(id, text, slow, onProblem)) };
}
