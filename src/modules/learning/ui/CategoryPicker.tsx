"use client";

import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { Icon, TextField } from "@/shared/ui";
import type { TopicCategory } from "../domain/learning";

/** Una de las que ya hay (null: sin categoría) o el nombre de una nueva. */
export type CategoryChoice = { id: string | null } | { name: string };

interface CategoryPickerProps {
  categories: TopicCategory[];
  value: CategoryChoice;
  onChange: (value: CategoryChoice) => void;
}

/** En qué categoría va un tema: se elige una, ninguna o se crea ahí mismo. */
export function CategoryPicker({ categories, value, onChange }: CategoryPickerProps) {
  const isNew = "name" in value;
  const pill = (active: boolean) =>
    cn(
      "flex min-h-11 max-w-full cursor-pointer items-center gap-1.5 rounded-full px-4 text-[15px] font-semibold transition-[background-color,transform] active:scale-95",
      active ? "bg-learn text-bg" : "bg-bg text-ink",
    );
  const option = (id: string | null, name: string) => {
    const active = !isNew && value.id === id;
    return (
      <button key={id ?? "none"} type="button" aria-pressed={active} onClick={() => onChange({ id })} className={pill(active)}>
        <span className="truncate">{name}</span>
      </button>
    );
  };
  return (
    <div className="flex flex-col gap-2">
      <div role="group" aria-label={t("Category")} className="flex flex-wrap gap-2">
        {categories.map((category) => option(category.id, category.name))}
        {option(null, t("No category"))}
        <button type="button" aria-pressed={isNew} onClick={() => onChange({ name: "" })} className={pill(isNew)}>
          <Icon name="plus" size={16} strokeWidth={2.5} />
          {t("New category")}
        </button>
      </div>
      {isNew && (
        <TextField
          label={t("Category name")}
          placeholder={t("e.g. Backend, Frontend, Databases")}
          autoFocus
          value={value.name}
          onChange={(e) => onChange({ name: e.target.value })}
        />
      )}
    </div>
  );
}
