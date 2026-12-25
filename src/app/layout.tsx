import "@fontsource-variable/inter";
import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/700.css";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: { default: "My Routine", template: "%s · My Routine" },
  description: "Daily routine: habits, gym, food, languages, learning and weekly progress.",
  applicationName: "My Routine",
  appleWebApp: { capable: true, title: "My Routine", statusBarStyle: "default" },
  icons: {
    icon: [
      { url: "/icons/icon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f4f0" },
    { media: "(prefers-color-scheme: dark)", color: "#121315" },
  ],
};

/**
 * Aplica el tema guardado antes del primer pintado para evitar el parpadeo.
 * La clave tiene que coincidir con THEME_STORAGE_KEY del módulo de ajustes.
 */
const themeScript = `try{var t=localStorage.getItem("my-routine:theme");document.documentElement.dataset.theme=t||"auto"}catch(e){document.documentElement.dataset.theme="auto"}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="auto" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
