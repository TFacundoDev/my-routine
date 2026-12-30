import { cn } from "../lib/cn";
import { dayParts, type DateKey } from "../lib/dates";
import { TONES, type Tone } from "./tones";

/** Una fecha como hojita de calendario: el mes arriba y el día grande. */
export function DateTile({ date, tone = "accent" }: { date: DateKey; tone?: Tone }) {
  const { month, day } = dayParts(date);
  return (
    <span className={cn("flex size-11 flex-none flex-col items-center justify-center rounded-xl", TONES[tone].soft)}>
      <span className="text-[11px] leading-none font-semibold">{month}</span>
      <span className="font-display text-lg leading-tight font-bold">{day}</span>
    </span>
  );
}
