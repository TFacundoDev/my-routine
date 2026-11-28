"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

const SECTIONS = [
  { href: "/aprender/ingles", label: "Inglés" },
  { href: "/aprender/programacion", label: "Programación" },
];

export default function LearnLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <>
      <nav aria-label="Qué aprender" className="pt-5">
        <ul className="grid grid-cols-2 gap-1 rounded-xl bg-line-soft p-1 lg:max-w-sm">
          {SECTIONS.map((s) => {
            const active = pathname.startsWith(s.href);
            return (
              <li key={s.href}>
                <Link
                  href={s.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-10 items-center justify-center rounded-lg text-sm font-semibold",
                    active ? "bg-surface text-ink" : "text-muted",
                  )}
                >
                  {s.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      {children}
    </>
  );
}
