"use client";

import Link from "next/link";
import { useState } from "react";
import type { BlockKind } from "@/modules/settings";
import { useNow } from "@/shared/hooks/use-now";
import { cn } from "@/shared/lib/cn";
import { formatClock, formatDayShort, minutesOfDay, timeToMinutes, todayKey } from "@/shared/lib/dates";
import { Icon, PageHeader, useConfirm, useToast, type IconName } from "@/shared/ui";
import { useUpdateDay } from "../application/use-day";
import { useDayPlan } from "../application/use-day-plan";
import { formatKm, type PlannedBlock } from "../domain/day";
import { addExtraBlock, changedFields, removeExtraBlock, setBlockDone, setBlockSkipped, setRun } from "../domain/day-changes";
import type { DayLog } from "../domain/day-log";
import { BackupNotice } from "./BackupNotice";
import { BlockDetail } from "./BlockDetail";
import { BlockOptionsSheet } from "./BlockOptionsSheet";
import { BlockRow } from "./BlockRow";
import { DayOverview } from "./DayOverview";
import { ExtraBlockSheet } from "./ExtraBlockSheet";
import { RunSheet } from "./RunSheet";

/** Todo se completa desde Hoy; esto lleva a la sección para configurar o ver más. */
const LINKS: Partial<Record<BlockKind, { href: string; label: string; tone: "accent" | "gym" }>> = {
  english: { href: "/idiomas", label: "Ver más en Idiomas", tone: "accent" },
  gym: { href: "/gym", label: "Ver más en Gym", tone: "gym" },
  meal: { href: "/comida", label: "Ver más en Comida", tone: "accent" },
  study: { href: "/aprendizaje/temas", label: "Ver más en Aprendizaje", tone: "accent" },
};

/** Qué ventana está abierta y sobre qué bloque (hay una sola a la vez). */
type Open = { panel: "detail" | "options" | "run"; blockId: string } | { panel: "extra"; blockId: string | null };

/** Hoy: los bloques del día. Cada uno se completa tocándolo; las ventanas y el cálculo del avance están en sus archivos. */
export function TodayScreen() {
  const now = useNow();
  const date = todayKey(now);
  const plan = useDayPlan(now);
  const updateDay = useUpdateDay(date);
  const toast = useToast();
  const confirm = useConfirm();
  const [open, setOpen] = useState<Open | null>(null);

  if (!plan) return <p className="pt-10 text-sm text-muted">Cargando…</p>;

  const { log, settings } = plan;
  const close = () => setOpen(null);
  const blockIn = (panel: Open["panel"]) => (open?.panel === panel ? (plan.blocks.find((b) => b.id === open.blockId) ?? null) : null);
  const detail = blockIn("detail");
  const options = blockIn("options");
  const running = blockIn("run");
  const km = log.runKm ?? settings.goals.runKm;
  const kmOf = (block: PlannedBlock | null) => (block?.kind === "run" && plan.isManual(block) ? km : null);

  /** Aplica un cambio al día y ofrece deshacerlo (vuelve solo lo que ese cambio tocó). */
  const change = (update: (l: DayLog) => DayLog, message: string) => {
    const previous = changedFields(log, update(log));
    updateDay.mutate(update);
    toast.showUndo(message, () => updateDay.mutate((l) => ({ ...l, ...previous })));
  };

  const toggle = (block: PlannedBlock) => {
    const done = plan.isDone(block);
    // Lo que se marca solo se completa (o se cambia) adentro.
    if (done ? !plan.isManual(block) : plan.completesItself(block)) return setOpen({ panel: "detail", blockId: block.id });
    // Al marcar Correr se preguntan los km.
    if (block.kind === "run" && !done) return setOpen({ panel: "run", blockId: block.id });
    close();
    change((l) => (block.kind === "run" ? setRun(l, block.id, null) : setBlockDone(l, block.id, !done)), `«${block.title}» ${done ? "desmarcado" : "marcado"}`);
  };

  const skip = (block: PlannedBlock, skipped: boolean) => {
    close();
    change((l) => setBlockSkipped(l, block.id, skipped), skipped ? `«${block.title}» hoy no` : `«${block.title}» vuelve a hoy`);
  };

  const removeExtra = async (block: PlannedBlock) => {
    close();
    if (!(await confirm({ title: `¿Quitar «${block.title}» de hoy?`, confirmLabel: "Quitar" }))) return;
    change((l) => removeExtraBlock(l, block.id), `«${block.title}» quitado de hoy`);
  };

  const nowMinutes = minutesOfDay(now);
  const endOf = (block: PlannedBlock) => timeToMinutes(block.end) ?? 0;
  const allDone = plan.total > 0 && plan.done === plan.total;

  return (
    <div className="flex flex-col gap-2 pb-44 lg:pb-28">
      <PageHeader
        eyebrow={`${formatDayShort(date)} · ${formatClock(now)}`}
        title="Hoy"
        aside={
          <div className="flex items-center gap-2">
            <span
              className={cn("flex items-center gap-1 pr-1 font-display text-[22px] font-bold lg:hidden", allDone && "text-ok")}
              aria-label={`${plan.done} de ${plan.total} hechos`}
            >
              {allDone && <Icon name="check" size={20} strokeWidth={3} />}
              {plan.done}/{plan.total}
            </span>
            <HeaderButton href="/progreso" icon="progress" label="Progreso" />
            <HeaderButton href="/ajustes" icon="settings" label="Ajustes" />
          </div>
        }
      />
      {/* En la compu: la lista a la izquierda y el avance, el horario y las fechas en un panel a la derecha. */}
      <div className="flex flex-col gap-2 lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start lg:gap-6">
        <DayOverview date={date} plan={plan} />

        <div className="mt-1 flex flex-col gap-2 lg:order-1 lg:mt-0">
          <BackupNotice />

          {plan.blocks.length === 0 && (
            <section className="flex flex-col gap-2 rounded-2xl bg-surface px-4 py-3.5">
              <p className="text-[15px] font-semibold">{plan.schedule.key === "weekend" ? "No armaste nada para el fin de semana." : "Todavía no armaste tu horario."}</p>
              <p className="text-sm text-muted">Agregá los bloques de tu día (comidas, gym, inglés, estudio…) y acá los vas marcando.</p>
              <Link href="/ajustes#schedule" className="self-start text-sm font-semibold text-accent">
                Armar mi horario
              </Link>
            </section>
          )}

          {/* Lo reemplazado por otra cosa solo hoy no se muestra: vuelve si quitás lo que lo reemplaza. */}
          {plan.blocks
            .filter((block) => !block.replacedBy)
            .map((block) => {
              const current = block.id === plan.current?.id;
              return (
                <BlockRow
                  key={block.id}
                  block={block}
                  done={plan.isDone(block)}
                  skipped={plan.isSkipped(block)}
                  current={current}
                  past={endOf(block) <= nowMinutes && endOf(block) > (timeToMinutes(block.time) ?? 0)}
                  minutesLeft={current ? Math.max(0, endOf(block) - nowMinutes) : null}
                  onToggle={() => toggle(block)}
                  onOpen={() => setOpen({ panel: "detail", blockId: block.id })}
                  onOptions={() => setOpen({ panel: "options", blockId: block.id })}
                />
              );
            })}

          <button
            type="button"
            onClick={() => setOpen({ panel: "extra", blockId: null })}
            className="flex min-h-13 cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line text-[15px] font-semibold text-muted"
          >
            <Icon name="plus" size={18} />
            Agregar algo a hoy
          </button>

          {allDone && (
            <section aria-live="polite" className="mt-1 flex flex-col gap-1.5 rounded-2xl bg-ok-soft p-4 text-ok-ink">
              <p className="font-display text-xl font-bold">Día completo</p>
              <p className="text-sm">Hiciste todo lo que te propusiste. Eso es constancia.</p>
            </section>
          )}
        </div>
      </div>

      <BlockDetail
        block={detail}
        date={date}
        done={detail ? plan.isDone(detail) : false}
        skipped={detail ? plan.isSkipped(detail) : false}
        current={detail !== null && detail.id === plan.current?.id}
        progress={detail ? plan.progressFor(detail.kind) : null}
        tone={(detail && LINKS[detail.kind]?.tone) ?? "accent"}
        km={kmOf(detail) === null ? null : formatKm(km)}
        link={(detail && LINKS[detail.kind]) ?? null}
        onClose={close}
        canMark={detail ? (plan.isDone(detail) ? plan.isManual(detail) : !plan.completesItself(detail)) : false}
        firstStudyId={plan.firstStudyId}
        onToggle={() => detail && toggle(detail)}
        onEdit={detail && kmOf(detail) !== null ? () => setOpen({ panel: "run", blockId: detail.id }) : null}
      />
      <BlockOptionsSheet
        block={options}
        skipped={options ? plan.isSkipped(options) : false}
        km={kmOf(options)}
        onClose={close}
        onSkip={(skipped) => options && skip(options, skipped)}
        onReplace={() => options && setOpen({ panel: "extra", blockId: options.id })}
        onEditKm={() => options && setOpen({ panel: "run", blockId: options.id })}
        onRemove={() => options && void removeExtra(options)}
      />
      <RunSheet
        open={running !== null}
        initialKm={km}
        onClose={close}
        onSave={(ranKm) => {
          close();
          if (running) change((l) => setRun(l, running.id, ranKm), `Corriste ${formatKm(ranKm)}`);
        }}
      />
      <ExtraBlockSheet
        open={open?.panel === "extra"}
        replacing={blockIn("extra")}
        replaceable={plan.blocks.filter((b) => !b.extra && !plan.isSkipped(b))}
        onClose={close}
        onAdd={(extra) => {
          close();
          updateDay.mutate((l) => addExtraBlock(l, extra));
        }}
      />
    </div>
  );
}

/** Acceso con solo un ícono a las pantallas que no están en el menú. */
function HeaderButton({ href, icon, label }: { href: string; icon: IconName; label: string }) {
  return (
    <Link href={href} aria-label={label} title={label} className="flex size-11 items-center justify-center rounded-xl bg-surface text-muted hover:text-ink">
      <Icon name={icon} size={20} />
    </Link>
  );
}
