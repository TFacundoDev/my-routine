"use client";

import "./globals.css";
import { ErrorScreen } from "./_components/ErrorScreen";

/** Se rompió algo que envuelve a toda la app. Reemplaza al layout, por eso trae su propio html y body. */
export default function GlobalError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en" data-theme="auto">
      <body className="min-h-dvh antialiased">
        <ErrorScreen error={error} onRetry={reset} />
      </body>
    </html>
  );
}
