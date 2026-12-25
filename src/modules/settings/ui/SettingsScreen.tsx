"use client";

import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { useIsDesktop } from "@/shared/hooks/use-media-query";
import { cn } from "@/shared/lib/cn";
import { Disclosure, Icon, MasterDetail, MasterItem, PageHeader, TONES, type IconName, type Tone } from "@/shared/ui";
import { AppearanceSection } from "./sections/AppearanceSection";
import { CalendarSection } from "./sections/CalendarSection";
import { DataSection } from "./sections/DataSection";
import { GoalsSection } from "./sections/GoalsSection";
import { ScheduleSection } from "./sections/ScheduleSection";

export interface SettingsSectionDef {
  id: string;
  title: string;
  description: string;
  icon: IconName;
  tone: Tone;
  content: ReactNode;
}

function SectionIcon({ icon, tone }: Pick<SettingsSectionDef, "icon" | "tone">) {
  return (
    <span className={cn("flex size-10 flex-none items-center justify-center rounded-xl", TONES[tone].soft)}>
      <Icon name={icon} size={20} />
    </span>
  );
}

interface SettingsScreenProps {
  /** Secciones que aportan otros módulos (las compone la capa app). */
  extraSections?: SettingsSectionDef[];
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

export function SettingsScreen({ extraSections = [] }: SettingsScreenProps) {
  const requested = useHashSection();
  // Sin tocar nada todavía (undefined), manda la sección pedida en la dirección.
  const [choice, setChoice] = useState<string | null | undefined>(undefined);
  const open = choice === undefined ? requested : choice;
  const isDesktop = useIsDesktop();
  const selected = open ?? "schedule";

  // Un enlace como /ajustes#account abre directamente esa sección y la muestra.
  useEffect(() => {
    if (requested) document.getElementById(`settings-${requested}`)?.scrollIntoView({ block: "start" });
  }, [requested]);

  const sections: SettingsSectionDef[] = [
    { id: "schedule", title: "My schedule", description: "Stages and daily blocks", icon: "today", tone: "accent", content: <ScheduleSection /> },
    { id: "calendar", title: "Dates", description: "Important dates and days left", icon: "calendar", tone: "ok", content: <CalendarSection /> },
    ...extraSections,
    { id: "goals", title: "Goals", description: "Protein, minutes, rest", icon: "target", tone: "gym", content: <GoalsSection /> },
    { id: "appearance", title: "Appearance", description: "Light, dark or automatic", icon: "moon", tone: "learn", content: <AppearanceSection /> },
    { id: "data", title: "My data", description: "Backup and reminder", icon: "folder", tone: "ok", content: <DataSection /> },
  ];

  return (
    <div className="flex flex-col gap-2 pb-28 lg:pb-12">
      <PageHeader title="Settings" back={{ href: "/hoy", label: "Today" }} />
      {isDesktop ? (
        // Compu: las secciones como menú a la izquierda y la elegida ocupando el resto.
        <MasterDetail
          listWidth="280px"
          list={sections.map((s) => (
            <MasterItem
              key={s.id}
              title={s.title}
              subtitle={s.description}
              leading={<SectionIcon icon={s.icon} tone={s.tone} />}
              active={selected === s.id}
              onSelect={() => setChoice(s.id)}
            />
          ))}
        >
          {(() => {
            const current = sections.find((s) => s.id === selected) ?? sections[0]!;
            return (
              <section aria-labelledby="settings-section-title" className="flex flex-col gap-3 rounded-2xl bg-surface p-5">
                <div className="flex flex-col gap-0.5">
                  <h2 id="settings-section-title" className="font-display text-xl font-bold">
                    {current.title}
                  </h2>
                  <p className="text-[13px] text-muted">{current.description}</p>
                </div>
                <div className="max-w-2xl">{current.content}</div>
              </section>
            );
          })()}
        </MasterDetail>
      ) : (
        sections.map((s) => (
          <div key={s.id} id={`settings-${s.id}`} className="scroll-mt-4">
            <Disclosure
              open={open === s.id}
              onToggle={() => setChoice(open === s.id ? null : s.id)}
              header={
                <span className="flex items-center gap-3">
                  <SectionIcon icon={s.icon} tone={s.tone} />
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-base font-semibold">{s.title}</span>
                    <span className="text-[13px] text-muted">{s.description}</span>
                  </span>
                </span>
              }
            >
              {s.content}
            </Disclosure>
          </div>
        ))
      )}
    </div>
  );
}
