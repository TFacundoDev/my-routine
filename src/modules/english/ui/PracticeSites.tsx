import { t } from "@/shared/i18n";
import { Icon } from "@/shared/ui";
import type { ActivityCategory } from "../domain/activities";
import { PRACTICE_SITES } from "../domain/sites";

/** Juegos y páginas de afuera para practicar algo. Se abren en otra pestaña. */
export function PracticeSites({ category }: { category: ActivityCategory }) {
  return (
    <section aria-label={t("Games and sites")} className="flex flex-col gap-1.5 p-1.5">
      <h3 className="px-1 text-[13px] font-medium text-muted">{t("Games and sites")}</h3>
      {PRACTICE_SITES[category].map((site) => (
        <a
          key={site.url}
          href={site.url}
          target="_blank"
          rel="noreferrer"
          className="flex min-h-16 items-center gap-3 rounded-2xl bg-accent-soft px-4 py-2.5 text-accent-ink transition-transform active:scale-[0.98]"
        >
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="text-[15px] font-bold">{site.name}</span>
            <span className="text-[13px] leading-snug">{site.what}</span>
          </span>
          <Icon name="external" size={18} className="flex-none" />
        </a>
      ))}
    </section>
  );
}
