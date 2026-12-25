import { QueryClient } from "@tanstack/react-query";

/**
 * Los datos son locales (la sincronización va aparte), así que:
 * - no hace falta refrescar al volver a la pestaña;
 * - `networkMode: "always"`: se lee y se guarda igual sin conexión. Por defecto la librería deja todo
 *   en pausa hasta que vuelve internet, y lo que no llegó a guardarse se pierde al cerrar la app.
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        networkMode: "always",
        staleTime: Infinity,
        refetchOnWindowFocus: false,
        retry: 1,
      },
      mutations: {
        networkMode: "always",
        retry: 0,
      },
    },
  });
}
