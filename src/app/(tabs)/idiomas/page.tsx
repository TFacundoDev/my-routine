import type { Metadata } from "next";
import { EnglishScreen } from "@/modules/english";
import { PageHeader } from "@/shared/ui";

export const metadata: Metadata = { title: "Idiomas" };

export default function LanguagesPage() {
  return (
    <>
      <PageHeader eyebrow="Inglés" title="Idiomas" />
      <EnglishScreen />
    </>
  );
}
