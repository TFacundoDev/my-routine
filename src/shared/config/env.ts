import { z } from "zod";

const envSchema = z.object({
  storageDriver: z.enum(["local"]).default("local"),
});

/**
 * Configuración pública validada al iniciar.
 * Agregar "supabase" al enum es el primer paso para el backend (ver ADR 0002).
 */
export const env = envSchema.parse({
  storageDriver: process.env.NEXT_PUBLIC_STORAGE_DRIVER || undefined,
});
