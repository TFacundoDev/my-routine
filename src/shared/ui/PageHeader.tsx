import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./Icon";

interface PageHeaderProps {
  eyebrow?: ReactNode;
  title: string;
  aside?: ReactNode;
  /** Pantalla de la que cuelga esta, para volver (las que no están en el menú). */
  back?: { href: string; label: string };
}

export function PageHeader({ eyebrow, title, aside, back }: PageHeaderProps) {
  return (
    <header className="flex items-end justify-between gap-3 pb-2.5 pt-6">
      <div className="flex min-w-0 flex-col gap-0.5">
        {back && (
          <Link href={back.href} className="-ml-1 flex min-h-11 items-center gap-1 self-start pr-2 text-sm font-semibold text-accent">
            <Icon name="chevronLeft" size={18} />
            {back.label}
          </Link>
        )}
        {eyebrow && <p className="text-[13px] font-medium text-muted">{eyebrow}</p>}
        <h1 className="font-display text-[32px] font-bold leading-tight tracking-tight">{title}</h1>
      </div>
      {aside}
    </header>
  );
}
