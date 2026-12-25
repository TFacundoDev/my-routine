"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import { AuthGate } from "@/modules/account";
import { ThemeSync } from "@/modules/settings";
import { requestPersistentStorage } from "@/shared/infrastructure/persistence";
import { createQueryClient } from "@/shared/query/query-client";
import { ConfirmProvider, ToastProvider, useToast } from "@/shared/ui";
import { UpdateNotice } from "./_components/UpdateNotice";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <AppProviders>{children}</AppProviders>
    </ToastProvider>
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
        <ThemeSync />
        <UpdateNotice />
        <AuthGate>{children}</AuthGate>
      </ConfirmProvider>
    </QueryClientProvider>
  );
}
