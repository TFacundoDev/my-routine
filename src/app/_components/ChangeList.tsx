import { language, t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { TONES, type Tone } from "@/shared/ui";
import type { Change, ChangeKind } from "../_releases/release";

const KINDS: Record<ChangeKind, { label: string; tone: Tone }> = {
  new: { label: t("New"), tone: "accent" },
  better: { label: t("Improved"), tone: "learn" },
  fix: { label: t("Fixed"), tone: "ok" },
};

/** Los cambios de una versión, cada uno con su etiqueta: nuevo, mejorado o arreglado. */
export function ChangeList({ changes }: { changes: Change[] }) {
  return (
    <ul className="flex flex-col gap-2.5">
      {changes.map((change) => {
        const { label, tone } = KINDS[change.kind];
        return (
          <li key={change.en} className="flex items-baseline gap-2.5">
            <span className={cn("min-w-19 flex-none rounded-lg px-2 py-0.5 text-center text-[13px] font-semibold", TONES[tone].soft)}>{label}</span>
            <span className="text-[15px] leading-snug">{change[language]}</span>
          </li>
        );
      })}
    </ul>
  );
}
