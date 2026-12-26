"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { useIsDesktop } from "@/shared/hooks/use-media-query";
import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { Icon, IconTile, MasterDetail, MasterItem, PageHeader, TONES, type IconName, type Tone } from "@/shared/ui";
import { AppearanceSection } from "./sections/AppearanceSection";
import { CalendarSection } from "./sections/CalendarSection";
import { DataSection } from "./sections/DataSection";
import { GoalsSection } from "./sections/GoalsSection";
import { ScheduleSection } from "./sections/ScheduleSection";

export interface SettingsSectionDef {
  id: string;
  title: string;
  icon: IconName;
  tone: Tone;
  content: ReactNode;
}

interface SettingsScreenProps {
  /** Secciones que aportan otros módulos (las compone la capa app). */
  extraSections?: SettingsSectionDef[];
  /** Va al final de todo. */
  lastSection?: SettingsSectionDef;
}

const onHashChange = (onChange: () => void) => {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
};

/**
 * Sección pedida en la dirección (ej. /ajustes#account). Al llegar desde otra pantalla, la dirección
 * se actualiza después del primer dibujo: por eso no alcanza con leerla una sola vez al empezar.
 */
const useHashSection = () =>
  useSyncExternalStore(
    onHashChange,
    () => window.location.hash.slice(1) || null,
    () => null,
  );

/** Abrir una sección (null = volver a la lista). Queda en la dirección, así el botón de volver del celular también funciona. */
const goTo = (id: string | null) => {
  window.location.hash = id ?? "";
};

/** Ajustes: un mosaico con las secciones, cada una de su color. Tocar una la abre; en la compu quedan al costado. */
export function SettingsScreen({ extraSections = [], lastSection }: SettingsScreenProps) {
  const requested = useHashSection();
  const isDesktop = useIsDesktop();
  const sections: SettingsSectionDef[] = [
    { id: "schedule", title: t("My schedule"), icon: "today", tone: "accent", content: <ScheduleSection /> },
    { id: "calendar", title: t("Dates"), icon: "calendar", tone: "ok", content: <CalendarSection /> },
    { id: "goals", title: t("Goals"), icon: "target", tone: "gym", content: <GoalsSection /> },
    ...extraSections,
    { id: "appearance", title: t("Language & theme"), icon: "moon", tone: "learn", content: <AppearanceSection /> },
    { id: "data", title: t("Backup"), icon: "folder", tone: "neutral", content: <DataSection /> },
    ...(lastSection ? [lastSection] : []),
  ];
  const section = sections.find((s) => s.id === requested) ?? null;

  // Cada sección se empieza a leer desde arriba.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [requested]);

  if (isDesktop) {
    const current = section ?? sections[0]!;
    return (
      <div className="flex flex-col gap-2 pb-12">
        <PageHeader title={t("Settings")} back={{ href: "/hoy", label: t("Today") }} />
        <MasterDetail
          listWidth="260px"
          list={sections.map((s) => (
            <MasterItem key={s.id} title={s.title} leading={<IconTile icon={s.icon} tone={s.tone} />} active={current.id === s.id} onSelect={() => goTo(s.id)} />
          ))}
        >
          <section aria-labelledby="settings-section-title" className="flex max-w-2xl flex-col gap-4">
            <h2 id="settings-section-title" className="font-display text-2xl font-bold">
              {current.title}
            </h2>
            {current.content}
          </section>
        </MasterDetail>
      </div>
    );
  }

  if (section) {
    return (
      <div className="flex flex-col gap-2 pb-28">
        <PageHeader title={section.title} back={{ label: t("Settings"), onClick: () => goTo(null) }} />
        {section.content}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2 pb-28">
      <PageHeader title={t("Settings")} back={{ href: "/hoy", label: t("Today") }} />
      <ul className="grid grid-cols-2 gap-2.5">
        {sections.map((s) => (
          // Si son impares, la última ocupa todo el ancho en vez de dejar un hueco.
          <li key={s.id} className="last:odd:col-span-2">
            <button
              type="button"
              onClick={() => goTo(s.id)}
              className={cn(
                "flex min-h-28 w-full cursor-pointer flex-col justify-between rounded-3xl p-4 text-left transition-transform active:scale-[0.97]",
                s.tone === "neutral" ? "bg-surface text-ink" : TONES[s.tone].soft,
              )}
            >
              <Icon name={s.icon} size={28} />
              <span className="font-display text-lg leading-tight font-bold">{s.title}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
