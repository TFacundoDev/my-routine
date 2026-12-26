import { releasesAfter } from "../../_releases/release";
import { RELEASES } from "../../_releases/releases";

/**
 * Versión publicada ahora (el commit del último deploy) y sus novedades. La app manda en `since`
 * hasta qué versión conoce y recibe solo lo que le falta: la que está abierta es la vieja, así que
 * no podría saberlo sola. Nunca se guarda en caché.
 */
export const dynamic = "force-dynamic";

export function GET(request: Request) {
  const version = process.env.VERCEL_GIT_COMMIT_SHA ?? process.env.APP_VERSION ?? "dev";
  const since = new URL(request.url).searchParams.get("since");
  const releases = since ? releasesAfter(RELEASES, since) : [];
  return Response.json({ version, releases }, { headers: { "Cache-Control": "no-store, max-age=0" } });
}
