import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./Icon";

interface PageHeaderProps {
  eyebrow?: ReactNode;
  title: string;
  aside?: ReactNode;
  /** Pantalla de la que cuelga esta, para volver (las que no están en el menú). */
  back?: { label: string } & ({ href: string } | { onClick: () => void });
}

const backClass = "-ml-1 flex min-h-11 cursor-pointer items-center gap-1 self-start pr-2 text-sm font-semibold text-accent";

export function PageHeader({ eyebrow, title, aside, back }: PageHeaderProps) {
  return (
    <header className="flex items-end justify-between gap-3 pb-2.5 pt-6">
      <div className="flex min-w-0 flex-col gap-0.5">
        {back && "href" in back && (
          <Link href={back.href} className={backClass}>
            <Icon name="chevronLeft" size={18} />
            {back.label}
          </Link>
        )}
        {back && "onClick" in back && (
          <button type="button" onClick={back.onClick} className={backClass}>
            <Icon name="chevronLeft" size={18} />
            {back.label}
          </button>
        )}
        {eyebrow && <p className="text-[13px] font-medium text-muted">{eyebrow}</p>}
        <h1 className="font-display text-[32px] font-bold leading-tight tracking-tight">{title}</h1>
      </div>
      {aside}
    </header>
  );
}
