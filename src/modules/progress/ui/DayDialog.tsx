"use client";

import type { ReactNode } from "react";
import { useEnglishDay, useNewWordsBetween } from "@/modules/english";
import { useWorkoutSummary } from "@/modules/gym";
import { useStudyDay } from "@/modules/learning";
import { choiceName, findMeal, hasChoice, useMealChoices } from "@/modules/nutrition";
import { useSettings } from "@/modules/settings";
import { useDayReview, type ReviewStatus } from "@/modules/today";
import { cn } from "@/shared/lib/cn";
import { addDays, formatDayShort } from "@/shared/lib/dates";
import { Dialog, Icon, IconTile, ProgressBar, type IconName, type Tone } from "@/shared/ui";

interface DayDialogProps {
  /** El día que se mira; null = cerrada. */
  date: string | null;
  today: string;
  onSelect: (date: string) => void;
  onClose: () => void;
}

/** Ventana con todo lo de un día. Las flechas pasan al anterior o al siguiente. */
export function DayDialog({ date, today, onSelect, onClose }: DayDialogProps) {
  const arrow = "flex size-11 cursor-pointer items-center justify-center rounded-xl text-muted hover:bg-surface-muted disabled:cursor-default disabled:opacity-30";
  return (
    <Dialog
      open={date !== null}
      onClose={onClose}
      title={date === today ? "Today" : date ? formatDayShort(date) : ""}
      actions={
        date && (
          <div className="flex flex-none">
            <button type="button" aria-label="Previous day" onClick={() => onSelect(addDays(date, -1))} className={arrow}>
              <Icon name="chevronLeft" />
            </button>
            <button type="button" aria-label="Next day" disabled={date >= today} onClick={() => onSelect(addDays(date, 1))} className={arrow}>
              <Icon name="chevronRight" />
            </button>
          </div>
        )
      }
    >
      {date && <DayDetail key={date} date={date} today={today} />}
    </Dialog>
  );
}

/** Todo lo de un día, cada parte en su recuadro. */
function DayDetail({ date, today }: { date: string; today: string }) {
  const { data: settings } = useSettings();
  const review = useDayReview(date);
  const study = useStudyDay(date);
  const english = useEnglishDay(date, settings?.goals.englishMinutes ?? 60);
  const newWords = useNewWordsBetween(date, date);
  const workout = useWorkoutSummary(date);
  const { data: meals } = useMealChoices(date);
  if (!review || !study || !meals) return <p className="text-sm text-muted">Loading…</p>;

  const eaten = meals.filter(hasChoice);
  const exercisesDone = workout?.exercises.filter((e) => e.sets.length > 0) ?? [];
  const learned = [...study.entries.map((e) => ({ text: e.title, hint: e.context.replace(/^(Topic|Project) · /, "") })), ...study.notes.map((n) => ({ text: n.text, hint: "Note" }))];
  const counted = review.blocks.filter((b) => b.status !== "skipped");
  const doneBlocks = counted.filter((b) => b.status === "done").length;
  const notOpened = !review.logged && date !== today;

  return (
    <div className="flex flex-col gap-3">
      <Part icon="today" title="Blocks" aside={counted.length > 0 && !notOpened ? `${doneBlocks} of ${counted.length}` : undefined}>
        {notOpened ? (
          <Empty text="You didn't open the app that day." />
        ) : review.blocks.length === 0 ? (
          <Empty text="Nothing was planned." />
        ) : (
          <>
            <ProgressBar value={doneBlocks} max={counted.length} label="Blocks done" className="mb-1" />
            <ul className="flex flex-col gap-1.5">
              {review.blocks.map((b) => (
                <li key={b.id} className="flex items-center gap-2.5 text-sm">
                  <StatusIcon status={b.status} />
                  <span className={cn("min-w-0 flex-1", b.status === "skipped" && "text-muted line-through", b.status === "pending" && "text-muted")}>{b.title}</span>
                  <span className="flex-none text-xs text-muted tabular-nums">{b.time}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </Part>

      <div className="grid gap-3 sm:grid-cols-2">
        <Part tone="learn" icon="learn" title="Learning">
          {learned.length === 0 ? (
            <Empty />
          ) : (
            <ul className="flex flex-col gap-1.5">
              {learned.map((l, i) => (
                <li key={i} className="flex flex-col text-sm">
                  <span className="font-semibold break-words">{l.text}</span>
                  <span className="text-xs text-muted">{l.hint}</span>
                </li>
              ))}
            </ul>
          )}
        </Part>

        <Part icon="talk" title="Languages">
          {!english || (english.minutes === 0 && !newWords) ? (
            <Empty />
          ) : (
            <div className="flex gap-4">
              <Stat value={`${english.minutes}`} label="min of practice" />
              {newWords ? <Stat value={`${newWords}`} label={newWords === 1 ? "new word" : "new words"} /> : null}
            </div>
          )}
        </Part>

        <Part tone="gym" icon="gym" title="Gym">
          {exercisesDone.length === 0 ? (
            <Empty text="No workout." />
          ) : (
            <div className="flex flex-col gap-1.5">
              {workout && (
                <span className="text-sm">
                  <span className="font-semibold">{workout.name}</span>
                  <span className="text-muted"> · {workout.focus}</span>
                </span>
              )}
              <ul className="flex flex-col gap-1">
                {exercisesDone.map((e) => (
                  <li key={e.key} className="flex justify-between gap-2 text-sm">
                    <span className="min-w-0">{e.name}</span>
                    <span className="flex-none text-xs text-muted">
                      {e.sets.length} {e.sets.length === 1 ? "set" : "sets"}
                      {e.sets.some((s) => s.kg) ? ` · ${Math.max(...e.sets.map((s) => s.kg ?? 0))} kg` : ""}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Part>

        <Part tone="food" icon="food" title="Food">
          {eaten.length === 0 ? (
            <Empty text="No meals logged." />
          ) : (
            <ul className="flex flex-col gap-1">
              {eaten.map((c) => (
                <li key={c.id} className="flex flex-col text-sm">
                  <span className="text-xs text-muted">{findMeal(c.meal).name}</span>
                  <span>{choiceName(c)}</span>
                </li>
              ))}
            </ul>
          )}
        </Part>
      </div>
    </div>
  );
}

function Part({ icon, tone = "accent", title, aside, children }: { icon: IconName; tone?: Tone; title: string; aside?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2 rounded-2xl bg-bg p-3.5">
      <h3 className="flex items-center gap-2">
        <IconTile icon={icon} tone={tone} className="size-8 rounded-lg" iconSize={17} />
        <span className="flex-1 text-[15px] font-semibold">{title}</span>
        {aside && <span className="text-[13px] font-semibold text-muted">{aside}</span>}
      </h3>
      {children}
    </section>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <span className="flex flex-col">
      <span className="font-display text-2xl leading-tight font-bold">{value}</span>
      <span className="text-xs text-muted">{label}</span>
    </span>
  );
}

function Empty({ text = "Nothing logged." }: { text?: string }) {
  return <p className="text-sm text-muted">{text}</p>;
}

function StatusIcon({ status }: { status: ReviewStatus }) {
  if (status === "done")
    return (
      <span aria-label="Done" className="flex size-5 flex-none items-center justify-center rounded-full bg-ok text-white">
        <Icon name="check" size={12} strokeWidth={3} />
      </span>
    );
  if (status === "skipped") return <span aria-label="Skipped that day" className="size-5 flex-none rounded-full border-2 border-dashed border-line" />;
  return <span aria-label="Not done" className="size-5 flex-none rounded-full border-2 border-line" />;
}
