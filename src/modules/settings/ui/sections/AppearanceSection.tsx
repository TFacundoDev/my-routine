"use client";

import { language, t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { Icon } from "@/shared/ui";
import { useSettings, useUpdateSettings } from "../../application/use-settings";
import { LanguageChoice } from "../LanguageChoice";
import type { Theme } from "../../domain/settings";

const OPTIONS: Array<{ value: Theme; label: string }> = [
  { value: "light", label: t("Light") },
  { value: "dark", label: t("Dark") },
  { value: "auto", label: t("Auto") },
];

/** Mini vista de cómo se ve la app con cada tema. "Automático" muestra mitad y mitad. */
function Preview({ theme }: { theme: Theme }) {
  const light = (
    <span className="flex h-full flex-1 flex-col gap-1 bg-[#f5f4f0] p-1.5">
      <span className="h-1.5 w-2/3 rounded-full bg-[#1b1c1f]" />
      <span className="h-3 rounded bg-white" />
      <span className="h-3 rounded bg-white" />
    </span>
  );
  const dark = (
    <span className="flex h-full flex-1 flex-col gap-1 bg-[#121315] p-1.5">
      <span className="h-1.5 w-2/3 rounded-full bg-[#ededed]" />
      <span className="h-3 rounded bg-[#1e2023]" />
      <span className="h-3 rounded bg-[#1e2023]" />
    </span>
  );
  return (
    <span aria-hidden="true" className="flex h-20 w-full overflow-hidden rounded-lg border border-line">
      {theme === "light" ? (
        light
      ) : theme === "dark" ? (
        dark
      ) : (
        <>
          {light}
          {dark}
        </>
      )}
    </span>
  );
}

export function AppearanceSection() {
  const { data: settings } = useSettings();
  const update = useUpdateSettings();
  if (!settings) return null;
  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="language-title" className="flex flex-col gap-2.5">
        <h3 id="language-title" className="px-1 text-[15px] font-bold">
          {t("Language")}
        </h3>
        <LanguageChoice value={settings.language ?? language} onChange={(next) => update.mutate((s) => ({ ...s, language: next }))} />
      </section>
      <section aria-labelledby="theme-title" className="flex flex-col gap-2.5">
        <h3 id="theme-title" className="px-1 text-[15px] font-bold">
          {t("Theme")}
        </h3>
        <div role="radiogroup" aria-labelledby="theme-title" className="grid grid-cols-3 gap-2">
          {OPTIONS.map((o) => {
            const active = settings.theme === o.value;
            return (
              <button
                key={o.value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => update.mutate((s) => ({ ...s, theme: o.value }))}
                className={cn(
                  "flex cursor-pointer flex-col gap-2 rounded-2xl border-2 bg-surface p-2 text-left transition-[border-color,transform] active:scale-[0.97]",
                  active ? "border-accent" : "border-transparent",
                )}
              >
                <Preview theme={o.value} />
                <span className="flex items-center justify-between gap-1 px-0.5 text-sm font-semibold">
                  {o.label}
                  {active && <Icon name="check" size={16} className="text-accent" />}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
