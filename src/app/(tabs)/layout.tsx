import type { ReactNode } from "react";
import { BottomNav } from "../_components/BottomNav";
import { ClientOnly } from "../_components/ClientOnly";
import { DaySummarySync } from "../_components/DaySummarySync";
import { MobileAccountBar } from "../_components/MobileAccountBar";
import { OnboardingGate } from "../_components/Onboarding";
import { SideNav } from "../_components/SideNav";

export default function TabsLayout({ children }: { children: ReactNode }) {
  return (
    // Celular: columna angosta y barra abajo. Tablet: columna más ancha. Compu: menú a la izquierda y más ancho.
    <div className="lg:pl-60">
      <SideNav />
      <main className="mx-auto max-w-lg px-5 sm:max-w-2xl sm:px-8 lg:max-w-5xl lg:px-10">
        <ClientOnly fallback={<p className="pt-10 text-sm text-muted">Loading…</p>}>
          <DaySummarySync />
          <MobileAccountBar />
          <OnboardingGate>{children}</OnboardingGate>
        </ClientOnly>
      </main>
      <BottomNav />
    </div>
  );
}
