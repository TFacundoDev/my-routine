/**
 * Versión publicada ahora (el commit del último deploy). La app la compara con la suya
 * para mostrar "Hay una versión nueva". Nunca se guarda en caché.
 */
export const dynamic = "force-dynamic";

export function GET() {
  const version = process.env.VERCEL_GIT_COMMIT_SHA ?? process.env.APP_VERSION ?? "dev";
  return Response.json({ version }, { headers: { "Cache-Control": "no-store, max-age=0" } });
}
