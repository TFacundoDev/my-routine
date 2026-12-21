import { z } from "zod";

const envSchema = z.object({
  /** Versión con la que se armó la app ("dev" en la compu): sirve para avisar que hay una nueva. */
  appVersion: z.string().min(1).default("dev"),
  storageDriver: z.enum(["local"]).default("local"),
  /** Cuentas y sincronización. Apagado, la app funciona como siempre: todo en el dispositivo. */
  sync: z
    .object({
      enabled: z.literal(true),
      supabaseUrl: z.url(),
      supabaseKey: z.string().min(1),
      apiUrl: z.url(),
      /** "¿Olvidaste tu contraseña?": se muestra solo con el correo de Supabase configurado (SMTP propio). */
      passwordReset: z.boolean(),
    })
    .or(z.object({ enabled: z.literal(false) })),
});

const syncOn = process.env.NEXT_PUBLIC_SYNC === "on";

/** Configuración pública validada al iniciar. */
export const env = envSchema.parse({
  appVersion: process.env.NEXT_PUBLIC_APP_VERSION || undefined,
  storageDriver: process.env.NEXT_PUBLIC_STORAGE_DRIVER || undefined,
  sync: syncOn
    ? {
        enabled: true,
        supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
        supabaseKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
        apiUrl: process.env.NEXT_PUBLIC_API_URL,
        passwordReset: process.env.NEXT_PUBLIC_PASSWORD_RESET === "on",
      }
    : { enabled: false },
});
