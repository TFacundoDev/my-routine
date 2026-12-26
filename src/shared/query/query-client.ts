import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";
import { t } from "@/shared/i18n";

/**
 * Los datos son locales (la sincronización va aparte), así que:
 * - no hace falta refrescar al volver a la pestaña;
 * - `networkMode: "always"`: se lee y se guarda igual sin conexión. Por defecto la librería deja todo
 *   en pausa hasta que vuelve internet, y lo que no llegó a guardarse se pierde al cerrar la app.
 *
 * `onError` avisa en pantalla de cualquier lectura o guardado que falle (ej. el celular sin espacio):
 * sin eso, la app seguía como si se hubiera guardado. Con `meta: { quiet: true }` no avisa: lo cuenta
 * la pantalla que lo pidió (ej. el diccionario, que necesita internet).
 */
export function createQueryClient(onError: (message: string) => void): QueryClient {
  const report = (message: string) => (error: unknown) => {
    console.error(error);
    onError(message);
  };
  const readFailed = report(t("Your data couldn't be read. Close the app and open it again."));
  const saveFailed = report(t("That couldn't be saved. Try again."));
  return new QueryClient({
    queryCache: new QueryCache({ onError: (error, query) => query.meta?.quiet || readFailed(error) }),
    mutationCache: new MutationCache({ onError: (error, _variables, _result, mutation) => mutation.meta?.quiet || saveFailed(error) }),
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
