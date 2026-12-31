import type { NextConfig } from "next";

/**
 * Versión de esta compilación: el commit que publicó Vercel (o APP_VERSION a mano; "dev" en la compu).
 * La app la compara con /api/version para avisar cuando hay una versión nueva.
 */
const appVersion = process.env.VERCEL_GIT_COMMIT_SHA ?? process.env.APP_VERSION ?? "dev";

/**
 * Protecciones del navegador para todas las páginas:
 * - que ningún otro sitio pueda mostrar la app adentro de la suya (para robar toques) ni cambiar a dónde apuntan sus enlaces;
 * - que no se adivinen tipos de archivo, y que a otros sitios no se les diga qué pantalla se estaba mirando;
 * - cámara, micrófono y ubicación apagados: la app no los usa.
 */
const SECURITY_HEADERS = [
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  env: { NEXT_PUBLIC_APP_VERSION: appVersion },
  poweredByHeader: false,
  // Las fotos de las comidas: se bajan una vez de Wikimedia Commons, y se achican y se guardan en WebP por un mes.
  images: {
    remotePatterns: [{ protocol: "https", hostname: "upload.wikimedia.org", pathname: "/wikipedia/commons/thumb/**" }],
    formats: ["image/webp"],
    qualities: [60],
    imageSizes: [256, 384],
    deviceSizes: [640, 828],
    minimumCacheTTL: 60 * 60 * 24 * 31,
  },
  async headers() {
    return [
      { source: "/:path*", headers: SECURITY_HEADERS },
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
        ],
      },
    ];
  },
};

export default nextConfig;
