/** No hay conexión o el servidor no respondió: se reintenta más tarde sin mostrar un error. */
export class OfflineError extends Error {}

/** La sesión venció o no es válida. */
export class UnauthorizedError extends Error {}

/** Ya se usó lo que el rango de la cuenta incluye por día. Reintentar no sirve hasta mañana. */
export class DailyLimitError extends Error {}

/** Tiempo máximo por pedido. El servidor gratis se duerme y tarda hasta un minuto en despertar. */
const TIMEOUT_MS = 90_000;

/** Los pedidos a la API de Mi Rutina, con la sesión de la persona. */
export class ApiClient {
  constructor(
    private readonly baseUrl: string,
    private readonly getToken: () => Promise<string | null>,
  ) {}

  async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    return (await (await this.send(path, init)).json()) as T;
  }

  /** Un archivo (por ejemplo, un audio) en vez de datos. */
  async download(path: string): Promise<Blob> {
    return (await this.send(path)).blob();
  }

  private async send(path: string, init: RequestInit = {}): Promise<Response> {
    const token = await this.getToken();
    if (!token) throw new UnauthorizedError("Not signed in");
    let response: Response;
    try {
      response = await fetch(`${this.baseUrl.replace(/\/$/, "")}${path}`, {
        ...init,
        // Sin límite, un pedido colgado (red inestable) dejaba la sincronización frenada hasta reabrir la app.
        signal: AbortSignal.timeout(TIMEOUT_MS),
        headers: { ...init.headers, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      });
    } catch {
      throw new OfflineError("Offline");
    }
    if (response.status === 401) throw new UnauthorizedError("Session expired");
    if (response.status === 429 && (await isDailyLimit(response))) throw new DailyLimitError("Daily limit reached");
    if (response.status >= 500 || response.status === 429) throw new OfflineError(`The server answered ${response.status}`);
    if (!response.ok) throw new Error(`Request failed (${response.status})`);
    return response;
  }
}

/** "Demasiados pedidos por minuto" también es 429: se distinguen por el `type` que manda la API. */
async function isDailyLimit(response: Response): Promise<boolean> {
  const problem = (await response.json().catch(() => null)) as { type?: unknown } | null;
  return problem?.type === "daily-limit";
}

let current: ApiClient | null = null;

/** Lo pone la cuenta al entrar y lo saca al salir. */
export function setApiClient(client: ApiClient | null): void {
  current = client;
}

/** null sin cuenta: lo que depende de la API no se ofrece y el resto de la app funciona igual. */
export function getApiClient(): ApiClient | null {
  return current;
}
