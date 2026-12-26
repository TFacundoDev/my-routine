"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import { AuthGate } from "@/modules/account";
import { LanguageSync, ThemeSync } from "@/modules/settings";
import { requestPersistentStorage } from "@/shared/infrastructure/persistence";
import { createQueryClient } from "@/shared/query/query-client";
import { ConfirmProvider, ToastProvider, useToast } from "@/shared/ui";
import { ClientOnly } from "./_components/ClientOnly";
import { PageTitle } from "./_components/PageTitle";
import { UpdateNotice } from "./_components/UpdateNotice";

export function Providers({ children }: { children: ReactNode }) {
  return (
    // El idioma y los datos están en el dispositivo: el servidor solo manda el fondo de la app.
    <ClientOnly
      fallback={
        <>
          <title>My Routine</title>
          <div className="min-h-dvh bg-bg" />
        </>
      }
    >
      <PageTitle />
      <ToastProvider>
        <AppProviders>{children}</AppProviders>
      </ToastProvider>
    </ClientOnly>
  );
}

function AppProviders({ children }: { children: ReactNode }) {
  const toast = useToast();
  const [queryClient] = useState(() => createQueryClient((message) => toast.show({ message })));

  useEffect(() => {
    void requestPersistentStorage();
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch((error: unknown) => console.warn("No se pudo registrar el service worker", error));
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ConfirmProvider>
        <LanguageSync />
        <ThemeSync />
        <UpdateNotice />
        <AuthGate>{children}</AuthGate>
      </ConfirmProvider>
    </QueryClientProvider>
  );
}
