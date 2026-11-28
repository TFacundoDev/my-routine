"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Disclosure, Icon, PageHeader } from "@/shared/ui";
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

  const sections: SettingsSectionDef[] = [
    { id: "schedule", title: "Mi horario", description: "Bloques de cada día", content: <ScheduleSection /> },
    { id: "calendar", title: "Fechas", description: "Fin de cursada y entregas", content: <CalendarSection /> },
    ...extraSections,
    { id: "goals", title: "Metas y números", description: "Proteína, minutos, descanso", content: <GoalsSection /> },
    { id: "appearance", title: "Apariencia", description: "Claro, oscuro o automático", content: <AppearanceSection /> },
    { id: "data", title: "Mis datos", description: "Respaldo", content: <DataSection /> },
  ];

  return (
    <div className="flex flex-col gap-2 pb-28 lg:pb-12">
      <Link href="/progreso" className="flex min-h-11 items-center gap-1.5 self-start pt-4 text-sm font-semibold text-accent lg:hidden">
        <Icon name="chevronLeft" size={18} />
        Progreso
      </Link>
      <PageHeader title="Ajustes" />
      {/* En la compu, las secciones en dos columnas. */}
      <div className="flex flex-col gap-2 lg:grid lg:grid-cols-2 lg:items-start lg:gap-3">
      {sections.map((s) => (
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
      ))}
      </div>
    </div>
  );
}
