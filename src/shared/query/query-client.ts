import { QueryClient } from "@tanstack/react-query";

/**
 * Los datos son locales, así que no hace falta refrescar al volver a la pestaña.
 * Cuando haya backend, estos valores se ajustan acá y ningún módulo cambia.
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: Infinity,
        refetchOnWindowFocus: false,
        retry: 1,
      },
      mutations: {
        retry: 0,
      },
    },
  });
}
