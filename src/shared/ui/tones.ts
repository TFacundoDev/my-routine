/** Cada sección tiene su color y lo lleva a todos lados: en Hoy, un bloque se ve del color de su sección. */
export type Tone = "accent" | "gym" | "food" | "learn" | "ok" | "neutral";

interface ToneClasses {
  /** Relleno pleno, con texto que contrasta en claro y en oscuro. */
  solid: string;
  soft: string;
  text: string;
  border: string;
  fill: string;
  stroke: string;
}

export const TONES: Record<Tone, ToneClasses> = {
  accent: { solid: "bg-accent text-bg", soft: "bg-accent-soft text-accent-ink", text: "text-accent", border: "border-accent", fill: "bg-accent", stroke: "stroke-accent" },
  gym: { solid: "bg-gym text-bg", soft: "bg-gym-soft text-gym-ink", text: "text-gym", border: "border-gym", fill: "bg-gym", stroke: "stroke-gym" },
  food: { solid: "bg-food text-bg", soft: "bg-food-soft text-food-ink", text: "text-food", border: "border-food", fill: "bg-food", stroke: "stroke-food" },
  learn: { solid: "bg-learn text-bg", soft: "bg-learn-soft text-learn-ink", text: "text-learn", border: "border-learn", fill: "bg-learn", stroke: "stroke-learn" },
  ok: { solid: "bg-ok text-white", soft: "bg-ok-soft text-ok-ink", text: "text-ok", border: "border-ok", fill: "bg-ok", stroke: "stroke-ok" },
  neutral: { solid: "bg-inverse text-inverse-ink", soft: "bg-line-soft text-muted", text: "text-muted", border: "border-line", fill: "bg-muted", stroke: "stroke-muted" },
};
