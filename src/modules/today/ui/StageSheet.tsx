"use client";

import Link from "next/link";
import { currentStage, useUpdateSettings, type Settings } from "@/modules/settings";
import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { Icon, Sheet, useToast } from "@/shared/ui";

/** Elegir la etapa de la rutina (Vacaciones, Cursada…). */
export function StageSheet({ open, settings, onClose }: { open: boolean; settings: Settings; onClose: () => void }) {
  const updateSettings = useUpdateSettings();
  const toast = useToast();
  return (
    <Sheet open={open} onClose={onClose} title={t("Which stage are you in?")}>
      <div className="flex flex-col gap-2">
        {settings.stages.map((stage) => {
          const active = stage.id === currentStage(settings).id;
          return (
            <button
              key={stage.id}
              type="button"
              aria-pressed={active}
              onClick={() => {
                onClose();
                if (active) return;
                const previous = settings.activeStageId;
                updateSettings.mutate((s) => ({ ...s, activeStageId: stage.id }));
                toast.showUndo(t("Stage: {name}", { name: stage.name }), () => updateSettings.mutate((s) => ({ ...s, activeStageId: previous })));
              }}
              className={cn(
                "flex min-h-13 cursor-pointer items-center justify-between gap-3 rounded-2xl border px-3.5 py-3 text-left",
                active ? "border-accent bg-accent-soft text-accent-ink" : "border-line",
              )}
            >
              <span className="text-[15px] font-semibold">{stage.name}</span>
              {active && <Icon name="check" size={18} />}
            </button>
          );
        })}
        <Link href="/ajustes" className="px-1 py-2 text-[13px] text-muted underline">
          {t("Edit stages")}
        </Link>
      </div>
    </Sheet>
  );
}
