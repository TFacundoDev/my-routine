"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { useIsDesktop } from "@/shared/hooks/use-media-query";
import { Disclosure, Icon, MasterDetail, MasterItem, PageHeader } from "@/shared/ui";
import { AppearanceSection } from "./sections/AppearanceSection";
import { CalendarSection } from "./sections/CalendarSection";
import { DataSection } from "./sections/DataSection";
import { GoalsSection } from "./sections/GoalsSection";
import { ScheduleSection } from "./sections/ScheduleSection";

export interface SettingsSectionDef {
  id: string;
  title: string;
  description: string;
  content: ReactNode;
}

interface SettingsScreenProps {
  /** Secciones que aportan otros módulos (las compone la capa app). */
  extraSections?: SettingsSectionDef[];
}

export function SettingsScreen({ extraSections = [] }: SettingsScreenProps) {
  const [open, setOpen] = useState<string | null>(null);
  const isDesktop = useIsDesktop();
  const [selected, setSelected] = useState("schedule");

  const sections: SettingsSectionDef[] = [
    { id: "schedule", title: "Mi horario", description: "Etapas y bloques de cada día", content: <ScheduleSection /> },
    { id: "calendar", title: "Fechas", description: "Entregas y finales", content: <CalendarSection /> },
    ...extraSections,
    { id: "goals", title: "Metas y números", description: "Proteína, minutos, descanso", content: <GoalsSection /> },
    { id: "appearance", title: "Apariencia", description: "Claro, oscuro o automático", content: <AppearanceSection /> },
    { id: "data", title: "Mis datos", description: "Respaldo y recordatorio", content: <DataSection /> },
  ];

  return (
    <div className="flex flex-col gap-2 pb-28 lg:pb-12">
      <Link href="/progreso" className="flex min-h-11 items-center gap-1.5 self-start pt-4 text-sm font-semibold text-accent lg:hidden">
        <Icon name="chevronLeft" size={18} />
        Progreso
      </Link>
      <PageHeader title="Ajustes" />
      {isDesktop ? (
        // Compu: las secciones como menú a la izquierda y la elegida ocupando el resto.
        <MasterDetail
          listWidth="240px"
          list={sections.map((s) => (
            <MasterItem key={s.id} title={s.title} subtitle={s.description} active={selected === s.id} onSelect={() => setSelected(s.id)} />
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
          <Disclosure
            key={s.id}
            open={open === s.id}
            onToggle={() => setOpen((current) => (current === s.id ? null : s.id))}
            header={
              <span className="flex flex-col gap-0.5">
                <span className="text-base font-semibold">{s.title}</span>
                <span className="text-[13px] text-muted">{s.description}</span>
              </span>
            }
          >
            {s.content}
          </Disclosure>
        ))
      )}
    </div>
  );
}
