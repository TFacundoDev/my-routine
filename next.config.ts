import type { NextConfig } from "next";

/**
 * Versión de esta compilación: el commit que publicó Vercel (o APP_VERSION a mano; "dev" en la compu).
 * La app la compara con /api/version para avisar cuando hay una versión nueva.
 */
const appVersion = process.env.VERCEL_GIT_COMMIT_SHA ?? process.env.APP_VERSION ?? "dev";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  env: { NEXT_PUBLIC_APP_VERSION: appVersion },
  poweredByHeader: false,
  async headers() {
    return [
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
