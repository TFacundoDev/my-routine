"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

const SECTIONS = [
  { href: "/aprendizaje/temas", label: "Temas" },
  { href: "/aprendizaje/proyectos", label: "Proyectos" },
];

export default function LearningLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <>
      {/* Un solo encabezado para la sección: título y selector Temas / Proyectos (al costado en la compu). */}
      <header className="flex flex-col gap-3 pb-1 pt-6 lg:flex-row lg:items-end lg:justify-between">
        <h1 className="font-display text-[32px] font-bold leading-tight tracking-tight">Aprendizaje</h1>
        <nav aria-label="Partes de aprendizaje" className="lg:w-80">
          <ul className="grid grid-cols-2 gap-1 rounded-xl bg-line-soft p-1">
            {SECTIONS.map((s) => {
              const active = pathname.startsWith(s.href);
              return (
                <li key={s.href}>
                  <Link
                    href={s.href}
                    aria-current={active ? "page" : undefined}
                    className={cn("flex min-h-10 items-center justify-center rounded-lg text-sm font-semibold", active ? "bg-surface text-ink shadow-sm" : "text-muted")}
                  >
                    {s.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </header>
      {children}
    </>
  );
}
