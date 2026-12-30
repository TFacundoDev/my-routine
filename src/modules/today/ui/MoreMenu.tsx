"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AccountSummary } from "@/modules/account";
import { useRank } from "@/shared/access";
import { t } from "@/shared/i18n";
import { cn } from "@/shared/lib/cn";
import { Icon, type IconName } from "@/shared/ui";

const LINKS: ReadonlyArray<{ href: string; icon: IconName; label: string }> = [
  { href: "/progreso", icon: "progress", label: t("Progress") },
  { href: "/ajustes", icon: "settings", label: t("Settings") },
];

/** Solo la ve el dueño de la app (y quien él haga admin). */
const ADMIN = { href: "/panel", icon: "users", label: t("Admin panel") } as const;

/** Los tres puntitos de Hoy: lo que no es de todos los días. Se cierra tocando afuera, con Escape o al salir con el teclado. */
export function MoreMenu() {
  const isAdmin = useRank() === "admin";
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={root} className="relative" onBlur={(e) => e.relatedTarget && !root.current?.contains(e.relatedTarget) && setOpen(false)}>
      <button
        ref={button}
        type="button"
        aria-label={t("Progress and settings")}
        title={t("Progress and settings")}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={cn("flex size-11 cursor-pointer items-center justify-center rounded-xl bg-surface transition-transform active:scale-90", open ? "text-ink" : "text-muted")}
      >
        <Icon name="more" size={20} strokeWidth={3} />
      </button>
      {open && (
        <div className="absolute top-full right-0 z-30 mt-2 w-64 animate-[fade-in_140ms_ease-out] rounded-2xl border border-line bg-surface p-1.5 shadow-lg">
          <AccountSummary className="mb-1.5 border-b border-line-soft px-3 pt-2 pb-3" />
          <ul>
            {[...LINKS, ...(isAdmin ? [ADMIN] : [])].map(({ href, icon, label }) => (
              <li key={href}>
                <Link href={href} className="flex min-h-12 items-center gap-3 rounded-xl px-3 text-base font-semibold hover:bg-bg">
                  <Icon name={icon} size={20} className="flex-none text-muted" />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
