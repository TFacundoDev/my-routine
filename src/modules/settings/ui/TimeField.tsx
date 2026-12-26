import { t } from "@/shared/i18n";

/** Una hora con su nombre arriba, para poner de a dos: desde y hasta. */
export function TimeField({ label, value, onChange, optional = false }: { label: string; value: string; onChange: (value: string) => void; optional?: boolean }) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5 text-[15px] font-semibold">
      <span>
        {label} {optional && <span className="font-normal text-muted">{t("(optional)")}</span>}
      </span>
      <input
        type="time"
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-14 w-full min-w-0 rounded-2xl bg-bg px-4 text-base font-semibold text-ink"
      />
    </label>
  );
}
