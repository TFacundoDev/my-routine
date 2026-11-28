import Link from "next/link";
import { cn } from "@/shared/lib/cn";
import { CheckButton, ProgressBar } from "@/shared/ui";
import type { PlannedBlock } from "../domain/day";

export interface BlockProgress {
  value: number;
  max: number;
  unit: string;
}

interface BlockRowProps {
  block: PlannedBlock;
  done: boolean;
  current: boolean;
  progress: BlockProgress | null;
  link: { href: string; tone: "accent" | "gym" } | null;
  onToggle: () => void;
}

export function BlockRow({ block, done, current, progress, link, onToggle }: BlockRowProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-2xl border-2 px-3.5 py-3",
        done ? "border-transparent bg-surface-muted" : current ? "border-accent bg-surface" : block.extra ? "border-transparent bg-warn-soft" : "border-transparent bg-surface",
      )}
    >
      <CheckButton checked={done} onToggle={onToggle} label={`${done ? "Desmarcar" : "Marcar"} ${block.title}`} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        {current && !done && <span className="text-[11px] font-bold tracking-wider text-accent">AHORA</span>}
        <span className={cn("text-base font-semibold", done && "text-muted line-through")}>{block.title}</span>
        <span className="text-[13px] text-muted">
          {block.time}
          {progress && !done && " · se marca solo al completarlo"}
        </span>
        {progress && !done && (
          <span className="mt-1 flex items-center gap-2">
            <ProgressBar value={progress.value} max={progress.max} tone={link?.tone ?? "accent"} className="flex-1" label={`Avance de ${block.title}`} />
            <span className="text-xs font-semibold">
              {progress.value}/{progress.max} {progress.unit}
            </span>
          </span>
        )}
      </div>
      {link && !done && (
        <Link
          href={link.href}
          className={cn(
            "rounded-xl px-3.5 py-3 text-[13px] font-semibold",
            link.tone === "gym" ? "bg-gym-soft text-gym-ink" : "bg-accent-soft text-accent-ink",
          )}
        >
          Ir
        </Link>
      )}
    </div>
  );
}
