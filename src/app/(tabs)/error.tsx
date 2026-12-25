"use client";

import { ErrorScreen } from "../_components/ErrorScreen";

/** Se rompió una sección: el menú sigue andando y se puede ir a otra. */
export default function TabError({ error, reset }: { error: Error; reset: () => void }) {
  return <ErrorScreen error={error} onRetry={reset} />;
}
