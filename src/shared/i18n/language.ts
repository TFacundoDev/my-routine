/**
 * El idioma de la app en este dispositivo. Se decide una sola vez, al cargar la página, y no cambia
 * mientras está abierta: elegir otro guarda la preferencia y recarga. Así cualquier texto, también los
 * que se arman al importar un archivo, sale en el idioma correcto sin pasar el idioma por toda la app.
 */
export const LANGUAGES = ["en", "es"] as const;
export type Language = (typeof LANGUAGES)[number];

/** Cada idioma con su propio nombre. */
export const LANGUAGE_NAMES: Record<Language, string> = { en: "English", es: "Español" };

export const LANGUAGE_STORAGE_KEY = "my-routine:lang";

const isLanguage = (value: unknown): value is Language => LANGUAGES.some((l) => l === value);

/** El elegido en este dispositivo; si nunca se eligió, el del navegador. En el servidor y en los tests, inglés. */
function detectLanguage(): Language {
  if (typeof window === "undefined") return "en";
  try {
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (isLanguage(saved)) return saved;
  } catch {
    // modo privado o almacenamiento bloqueado: se usa el idioma del navegador
  }
  return navigator.language.toLowerCase().startsWith("es") ? "es" : "en";
}

export const language: Language = detectLanguage();

/** Para dar formato a números y horas. */
export const LOCALE = language === "es" ? "es-AR" : "en-US";

/**
 * Deja la app en otro idioma y la recarga. Si no se puede guardar la preferencia no recarga:
 * volvería a abrir en el idioma de antes, una y otra vez.
 */
export function switchLanguage(next: Language): void {
  if (next === language) return;
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
    if (localStorage.getItem(LANGUAGE_STORAGE_KEY) !== next) return;
  } catch {
    return;
  }
  window.location.reload();
}
