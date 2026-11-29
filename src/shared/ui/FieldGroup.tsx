import type { ReactNode } from "react";
import { cn } from "../lib/cn";

/** Un grupo de campos con su título, para ordenar pantallas de configuración. */
export function FieldGroup({ title, aside, children, className }: { title: string; aside?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("flex flex-col gap-2", className)}>
      <div className="flex min-h-7 items-center justify-between gap-2">
        <h3 className="text-[15px] font-semibold">{title}</h3>
        {aside}
      </div>
      {children}
    </section>
  );
}
