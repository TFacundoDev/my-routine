import { LOCALE, t } from "@/shared/i18n";
import { RELEASES } from "../_releases/releases";
import { ChangeList } from "./ChangeList";

/** Ajustes → Novedades: qué trajo cada versión, de la más nueva a la más vieja. */
export function WhatsNewSection() {
  return (
    <ol className="flex flex-col gap-3">
      {RELEASES.map((release) => (
        <li key={release.version} className="flex flex-col gap-4 rounded-3xl bg-surface p-5">
          <h3 className="flex items-baseline justify-between gap-3">
            <span className="font-display text-xl font-bold">{t("Version {version}", { version: release.version })}</span>
            <time dateTime={release.date} className="text-[13px] text-muted">
              {new Date(`${release.date}T12:00`).toLocaleDateString(LOCALE, { dateStyle: "long" })}
            </time>
          </h3>
          <ChangeList changes={release.changes} />
        </li>
      ))}
    </ol>
  );
}
