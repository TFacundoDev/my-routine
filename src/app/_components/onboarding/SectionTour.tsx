import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { Icon, TONES } from "@/shared/ui";
import { SectionPreview } from "./SectionPreview";
import { SECTIONS, type SectionId } from "./sections";

interface SectionTourProps {
  current: SectionId;
  onChange: (id: SectionId) => void;
  /** El nombre y la frase de la sección. En la bienvenida ya están en el título de la pantalla. */
  heading?: boolean;
}

/** Qué se puede hacer en cada sección: un ejemplo dibujado como se ve en la app y sus opciones al lado. */
export function SectionTour({ current, onChange, heading = false }: SectionTourProps) {
  const section = SECTIONS.find((s) => s.id === current) ?? SECTIONS[0]!;
  return (
    <div className="flex flex-col gap-5">
      <div role="group" aria-label={t("Sections")} className="grid grid-cols-6 gap-1.5 sm:gap-2">
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-label={s.title}
            aria-pressed={s.id === section.id}
            onClick={() => onChange(s.id)}
            className={cn(
              "flex min-h-12 min-w-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl transition-[background-color,transform] active:scale-95 sm:min-h-16",
              s.id === section.id ? TONES[s.tone].solid : "bg-surface text-muted hover:text-ink",
            )}
          >
            <Icon name={s.icon} size={22} />
            {/* En el celular no entran los nombres: queda el ícono, y el nombre está en el título. */}
            <span className="hidden text-[13px] font-semibold sm:block">{s.title}</span>
          </button>
        ))}
      </div>

      {heading && (
        <div className="flex flex-col gap-0.5">
          <h3 className="font-display text-2xl font-bold">{section.title}</h3>
          <p className="text-base text-muted">{section.text}</p>
        </div>
      )}

      <div key={section.id} className="grid animate-[fade-in_200ms_ease-out] items-center gap-5 md:grid-cols-2 md:gap-8">
        <SectionPreview id={section.id} />
        <ul className="flex flex-col gap-3.5">
          {section.tips.map((tip) => (
            <li key={tip.text} className="flex items-center gap-3">
              <span className={cn("flex size-10 flex-none items-center justify-center rounded-xl", TONES[section.tone].soft)}>
                <Icon name={tip.icon} size={20} />
              </span>
              <span className="text-[15px] leading-snug font-medium lg:text-base">{tip.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
