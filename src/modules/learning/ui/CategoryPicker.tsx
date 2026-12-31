"use client";

import { t } from "@/shared/i18n";
import { PillPicker, type PillChoice } from "@/shared/ui";
import type { TopicCategory } from "../domain/learning";

interface CategoryPickerProps {
  categories: TopicCategory[];
  value: PillChoice;
  onChange: (value: PillChoice) => void;
}

/** En qué categoría va un tema: se elige una, ninguna o se crea ahí mismo. */
export function CategoryPicker({ categories, value, onChange }: CategoryPickerProps) {
  return (
    <PillPicker
      tone="learn"
      label={t("Category")}
      options={[...categories, { id: null, name: t("No category") }]}
      value={value}
      onChange={onChange}
      create={{ label: t("New category"), field: t("Category name"), placeholder: t("e.g. Backend, Frontend, Databases") }}
    />
  );
}
