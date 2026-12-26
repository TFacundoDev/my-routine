"use client";

import Link from "next/link";
import { t } from "@/shared/i18n";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-3 px-6 text-center">
      <h1 className="font-display text-2xl font-bold">{t("This page doesn't exist")}</h1>
      <Link href="/hoy" className="flex min-h-11 items-center font-semibold text-accent">
        {t("Go to Today")}
      </Link>
    </main>
  );
}
