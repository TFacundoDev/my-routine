import { useState } from "react";
import { blockLook, type Block } from "@/modules/settings";
import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { CheckButton, Confetti, Icon } from "@/shared/ui";

/** Cuántos bloques del día se muestran para probar. */
const SAMPLE = 3;

/** Probar cómo se marca, con los primeros bloques de su propio día. Es de muestra: no anota nada. */
export function TryStep({ blocks }: { blocks: Block[] }) {
  const [done, setDone] = useState<string[]>([]);
  const sample = blocks.slice(0, SAMPLE);
  const complete = done.length === sample.length;
  return (
    <div className="flex flex-col gap-5">
      <ul className="flex flex-col gap-2">
        {sample.map((block) => {
          const { tone, icon } = blockLook(block);
          const isDone = done.includes(block.id);
          return (
            <li key={block.id} className="flex min-h-18 items-center gap-3 rounded-2xl bg-surface px-3.5">
              <CheckButton
                checked={isDone}
                tone={tone}
                icon={icon}
                label={isDone ? t("Unmark {name}", { name: block.title }) : t("Mark {name}", { name: block.title })}
                onToggle={() => setDone(isDone ? done.filter((id) => id !== block.id) : [...done, block.id])}
              />
              <span className="flex min-w-0 flex-col">
                <span className={cn("text-[17px] font-semibold", isDone && "text-muted line-through")}>{block.title}</span>
                <span className="text-[13px] text-muted">{block.time}</span>
              </span>
            </li>
          );
        })}
      </ul>
      <p role="status" className="relative flex min-h-24 items-center justify-center text-center">
        {complete && (
          <>
            <Confetti />
            <span className="flex animate-[bounce-in_420ms_ease-out] items-center gap-2 font-display text-2xl font-bold text-ok">
              <Icon name="check" size={26} strokeWidth={3} />
              {t("Day complete")}
            </span>
          </>
        )}
      </p>
    </div>
  );
}
