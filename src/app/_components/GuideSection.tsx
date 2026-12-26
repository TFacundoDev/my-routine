"use client";

import { useState } from "react";
import { useUpdateSettings } from "@/modules/settings";
import { t } from "@/shared/i18n";
import { Button } from "@/shared/ui";
import { SectionTour } from "./onboarding/SectionTour";
import type { SectionId } from "./onboarding/sections";

/** Ajustes → Guía: el recorrido por la app para consultarlo cuando haga falta. */
export function GuideSection() {
  const update = useUpdateSettings();
  const [section, setSection] = useState<SectionId>("today");
  return (
    <div className="flex flex-col gap-6">
      <SectionTour current={section} onChange={setSection} heading />
      <Button variant="link" className="self-start text-muted" onClick={() => update.mutate((s) => ({ ...s, onboarding: "pending" }))}>
        {t("Show the welcome guide again")}
      </Button>
    </div>
  );
}
