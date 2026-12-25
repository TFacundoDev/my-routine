import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";

/**
 * Los datos son locales (la sincronización va aparte), así que:
 * - no hace falta refrescar al volver a la pestaña;
 * - `networkMode: "always"`: se lee y se guarda igual sin conexión. Por defecto la librería deja todo
 *   en pausa hasta que vuelve internet, y lo que no llegó a guardarse se pierde al cerrar la app.
 *
 * `onError` avisa en pantalla de cualquier lectura o guardado que falle (ej. el celular sin espacio):
 * sin eso, la app seguía como si se hubiera guardado.
 */
export function createQueryClient(onError: (message: string) => void): QueryClient {
  const report = (message: string) => (error: unknown) => {
    console.error(error);
    onError(message);
  };
  return new QueryClient({
    queryCache: new QueryCache({ onError: report("Your data couldn't be read. Close the app and open it again.") }),
    mutationCache: new MutationCache({ onError: report("That couldn't be saved. Try again.") }),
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
