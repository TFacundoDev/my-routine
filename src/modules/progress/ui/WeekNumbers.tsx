import Link from "next/link";
import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { Icon, TONES, type IconName, type Tone } from "@/shared/ui";
import { formatNumber, type WeekStats } from "../domain/progress";

/** Los números de la semana, cada uno del color de su sección y con un enlace a ella. Solo los que tienen algo. */
export function WeekNumbers({ stats }: { stats: WeekStats }) {
  const all: Array<{ tone: Tone; icon: IconName; value: string; label: string; href: string; show: boolean }> = [
    { tone: "gym", icon: "gym", value: `${stats.gymDays}`, label: stats.gymDays === 1 ? t("gym day") : t("gym days"), href: "/gym", show: stats.gymDays > 0 },
    { tone: "food", icon: "food", value: `${stats.proteinAverage ?? 0} g`, label: t("protein a day"), href: "/comida", show: stats.proteinAverage !== null },
    { tone: "accent", icon: "talk", value: `${stats.englishMinutes}`, label: t("min of English"), href: "/idiomas", show: stats.englishMinutes > 0 },
    { tone: "accent", icon: "cards", value: `${stats.newWords}`, label: stats.newWords === 1 ? t("new word") : t("new words"), href: "/idiomas", show: stats.newWords > 0 },
    {
      tone: "learn",
      icon: "learn",
      value: `${stats.learnedItems}`,
      label: stats.learnedItems === 1 ? t("concept") : t("concepts"),
      href: "/aprendizaje/temas",
      show: stats.learnedItems > 0,
    },
    { tone: "gym", icon: "run", value: `${formatNumber(stats.runKm)} km`, label: t("run"), href: "/hoy", show: stats.runKm > 0 },
  ];
  const items = all.filter((item) => item.show);
  if (items.length === 0) return null;
  return (
    <section className="grid grid-cols-2 gap-2" aria-label={t("This week in numbers")}>
      {items.map(({ tone, icon, value, label, href }, i) => (
        <Link
          key={label}
          href={href}
          className={cn(
            "flex items-center gap-3 rounded-2xl p-3.5 transition-transform active:scale-[0.97]",
            TONES[tone].soft,
            // Si quedan impares, el último ocupa todo el ancho en vez de dejar un hueco.
            i === items.length - 1 && items.length % 2 === 1 && "col-span-2",
          )}
        >
          <Icon name={icon} size={24} className="flex-none" />
          <span className="flex min-w-0 flex-col">
            <span className="font-display text-2xl leading-tight font-bold">{value}</span>
            <span className="text-[13px]">{label}</span>
          </span>
        </Link>
      ))}
    </section>
  );
}
