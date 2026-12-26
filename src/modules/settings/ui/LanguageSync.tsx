"use client";

import { useIsMutating } from "@tanstack/react-query";
import { useEffect } from "react";
import { language, switchLanguage } from "@/shared/i18n";
import { useSettings } from "../application/use-settings";

/**
 * Pasa la app al idioma de la cuenta: al elegir otro en Ajustes, o al entrar en un dispositivo que estaba en otro.
 * Una cuenta nueva sigue en el del dispositivo hasta que elige; las que ya se usaban sin elegir están en inglés.
 */
export function LanguageSync() {
  const { data } = useSettings();
  // Cambiar de idioma recarga la página: primero tiene que terminar de guardarse.
  const saving = useIsMutating() > 0;
  const wanted = data ? (data.language ?? (data.onboarding === "pending" ? language : "en")) : null;

  useEffect(() => {
    document.documentElement.lang = language;
  }, []);

  useEffect(() => {
    if (wanted && !saving) switchLanguage(wanted);
  }, [wanted, saving]);

  return null;
}
