import type { ReactNode } from "react";

interface PageHeaderProps {
  eyebrow?: ReactNode;
  title: string;
  aside?: ReactNode;
}

export function PageHeader({ eyebrow, title, aside }: PageHeaderProps) {
  return (
    <header className="flex items-end justify-between gap-3 pb-2.5 pt-6">
      <div className="flex min-w-0 flex-col gap-0.5">
        {eyebrow && <p className="text-[13px] font-medium text-muted">{eyebrow}</p>}
        <h1 className="font-display text-[32px] font-bold leading-tight tracking-tight">{title}</h1>
      </div>
      {aside}
    </header>
  );
}
