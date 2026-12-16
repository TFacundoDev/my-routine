"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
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

/** Sección pedida en la dirección (ej. /ajustes#account). La pantalla se muestra solo en el navegador. */
const sectionFromHash = () => (typeof window === "undefined" ? null : window.location.hash.slice(1) || null);

export function SettingsScreen({ extraSections = [] }: SettingsScreenProps) {
  const router = useRouter();
  const [initialSection] = useState(sectionFromHash);
  const [open, setOpen] = useState<string | null>(initialSection);
  const isDesktop = useIsDesktop();
  const [selected, setSelected] = useState(initialSection ?? "schedule");

  // Un enlace como /ajustes#account abre directamente esa sección y la muestra.
  useEffect(() => {
    if (initialSection) document.getElementById(`settings-${initialSection}`)?.scrollIntoView({ block: "start" });
  }, [initialSection]);

  const sections: SettingsSectionDef[] = [
    { id: "schedule", title: "Mi horario", description: "Etapas y bloques de cada día", content: <ScheduleSection /> },
    { id: "calendar", title: "Fechas", description: "Fechas importantes y cuánto falta", content: <CalendarSection /> },
    ...extraSections,
    { id: "goals", title: "Metas y números", description: "Proteína, minutos, descanso", content: <GoalsSection /> },
    { id: "appearance", title: "Apariencia", description: "Claro, oscuro o automático", content: <AppearanceSection /> },
    { id: "data", title: "Mis datos", description: "Respaldo y recordatorio", content: <DataSection /> },
  ];

  return (
    <div className="flex flex-col gap-2 pb-28 lg:pb-12">
      <button
        type="button"
        onClick={() => (window.history.length > 1 ? router.back() : router.push("/hoy"))}
        className="flex min-h-11 cursor-pointer items-center gap-1.5 self-start pt-4 text-sm font-semibold text-accent lg:hidden"
      >
        <Icon name="chevronLeft" size={18} />
        Volver
      </button>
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
          <div key={s.id} id={`settings-${s.id}`} className="scroll-mt-4">
            <Disclosure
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
          </div>
        ))
      )}
    </div>
  );
}
