import { redirect } from "next/navigation";

/** Dirección vieja: se mantiene para que no se rompan los accesos guardados. */
export default function RedirectPage() {
  redirect("/aprendizaje/temas");
}
