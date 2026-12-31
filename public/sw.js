/**
 * Service worker mínimo para que la app abra sin conexión.
 * - Páginas: red primero, y si no hay conexión, la última versión guardada.
 * - Archivos estáticos de Next (con hash en el nombre) y dibujos de comidas (al cambiar uno, subir CACHE): caché primero.
 * Los datos no pasan por acá: viven en IndexedDB.
 */
const CACHE = "my-routine-v6";
const SHELL = ["/hoy", "/gym", "/comida", "/idiomas", "/aprendizaje/temas", "/aprendizaje/proyectos", "/progreso", "/ajustes"];

/** Guarda una copia para usar sin conexión. Solo respuestas buenas: si no, un error del servidor quedaría guardado como si fuera la app. */
function keep(event, response) {
  if (!response.ok) return response;
  const copy = response.clone();
  event.waitUntil(caches.open(CACHE).then((cache) => cache.put(event.request, copy)).catch(() => undefined));
  return response;
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .catch(() => undefined)
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => keep(event, response))
        .catch(() => caches.match(request).then((cached) => cached || caches.match("/hoy"))),
    );
    return;
  }

  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/") || url.pathname.startsWith("/meals/") || url.pathname.endsWith(".woff2")) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => keep(event, response)),
      ),
    );
  }
});
