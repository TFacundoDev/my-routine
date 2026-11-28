import type { ReactNode } from "react";
import { BottomNav } from "../_components/BottomNav";
import { ClientOnly } from "../_components/ClientOnly";

export default function TabsLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <main className="mx-auto max-w-lg px-5">
        <ClientOnly fallback={<p className="pt-10 text-sm text-muted">Cargando…</p>}>{children}</ClientOnly>
      </main>
      <BottomNav />
    </>
  );
}
